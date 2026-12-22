import { todayInBerlin, type BranchRow } from "@maps/backend-client";
import { useCallback, useMemo, useRef, useState } from "react";
import type { CompanySettings, Technician } from "../../data/rows";
import { useServices } from "../../services/services";
import { describeError } from "../route-planner/plannerErrors";
import { defaultEnd, resolvePlace } from "../route-planner/endpoints";
import { geocodeEntries, type Entry } from "./geocodeLines";
import { isFixed, replanTour, stopInput, technicianInput, toDayResult, type Customer } from "./gatewayInput";
import { parseLines } from "./parseLines";
import { saveWeek } from "./saveWeek";
import { allIds } from "./selection";
import { mondayOf, workWeek } from "./week";
import { cascade, emptyWeek, moveStop, setTour, type Moved, type WeekState } from "./weekPlan";

interface Input {
  readonly technicians: readonly Technician[];
  readonly company: CompanySettings | undefined;
  readonly branches: readonly BranchRow[];
  readonly reload: () => Promise<void>;
}

const MAX_TECHNICIANS = 10;

/** Zustand und Abläufe von "Mehrere Kunden verteilen": eingeben, suchen, verteilen, umsetzen, speichern. */
export function useWeekPlanner({ technicians, company, branches, reload }: Input) {
  const { gateway, supabase } = useServices();
  const [monday, setMonday] = useState(() => mondayOf(todayInBerlin()));
  const week = useMemo(() => workWeek(monday), [monday]);
  const [day, setDay] = useState(() => {
    const today = todayInBerlin();
    return week.includes(today) ? today : week[0]!;
  });
  // Bis jemand etwas abwählt: alle Techniker, auch wenn die Liste erst später lädt.
  const [picked, setSelected] = useState<ReadonlySet<string>>();
  const selected = picked ?? allIds(technicians);
  const [texts, setTexts] = useState<Readonly<Record<string, string>>>({});
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const [customers, setCustomers] = useState<ReadonlyMap<string, Customer>>(new Map());
  const [state, setState] = useState<WeekState>(emptyWeek);
  const [moved, setMoved] = useState<readonly Moved[]>([]);
  const [busy, setBusy] = useState<"suchen" | "planen" | "speichern">();
  const [replanning, setReplanning] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const abort = useRef<AbortController>(undefined);

  const text = texts[day] ?? "";
  const setText = (value: string) => {
    setTexts((t) => ({ ...t, [day]: value }));
    // Geänderter Text: alte Suchergebnisse gelten nicht mehr.
    abort.current?.abort();
    setEntries([]);
  };
  const chosen = technicians.filter((t) => selected.has(t.id));

  const inputFor = useCallback(
    (t: Technician, d: string) => (company ? technicianInput(t, company, branches, d) : undefined),
    [company, branches],
  );

  const changeWeek = (next: string) => {
    setMonday(next);
    setDay(next);
  };

  async function plan() {
    if (!company) return;
    setMessage(undefined);
    if (chosen.length === 0) return setMessage({ ok: false, text: "Wähle mindestens einen Techniker." });
    if (chosen.length > MAX_TECHNICIANS) return setMessage({ ok: false, text: `Höchstens ${MAX_TECHNICIANS} Techniker auf einmal. Wähle oben rechts im Feld weniger aus.` });
    const { lines, dropped } = parseLines(text);
    if (lines.length === 0) return setMessage({ ok: false, text: "Trage zuerst Adressen ein, eine pro Zeile." });

    // 1. Adressen suchen (nur einmal pro Text), unsichere zuerst bestätigen lassen.
    let current = entries;
    if (current.length === 0) {
      current = lines.map((line) => ({ id: crypto.randomUUID(), line }));
      setBusy("suchen");
      const controller = new AbortController();
      abort.current = controller;
      const found = new Map<string, Entry>();
      await geocodeEntries(gateway, current, branches[0] && { lat: branches[0].lat, lng: branches[0].lng }, (e) => {
        found.set(e.id, e);
        setEntries(current.map((x) => found.get(x.id) ?? x));
      }, controller.signal);
      setBusy(undefined);
      if (controller.signal.aborted) return;
      current = current.map((x) => found.get(x.id) ?? x);
      setEntries(current);
      const unsure = current.filter((e) => e.uncertain).length;
      if (unsure > 0) return setMessage({ ok: false, text: `${unsure} Adressen sind unsicher. Bitte unten prüfen und dann noch einmal auf Planen.` });
    }
    const usable = current.filter((e) => e.choice !== undefined && e.suggestions?.[e.choice]);
    const fresh: Customer[] = usable.map((e) => ({
      id: e.id,
      address: e.suggestions![e.choice!]!,
      day,
      ...(e.line.name && { name: e.line.name }),
      ...(e.line.minutes !== undefined && { minutes: e.line.minutes }),
      ...(e.line.from && { from: e.line.from, to: e.line.to ?? e.line.from }),
    }));
    const all = new Map(customers);
    fresh.forEach((c) => all.set(c.id, c));

    // 2. Verteilen, Überhang auf die nächsten Tage.
    setBusy("planen");
    try {
      const result = await cascade({
        week,
        start: day,
        entered: fresh.map((c) => c.id),
        state,
        isFixed: (id) => isFixed(all.get(id)),
        distribute: async (d, ids) => {
          const techs = chosen.flatMap((t) => inputFor(t, d) ?? []);
          const stops = ids.map((id) => stopInput(all.get(id)!, company, d));
          return toDayResult(await gateway.distribute({ day: d, parkingMinutes: company.parking_minutes, technicians: techs, stops }));
        },
      });
      setCustomers(all);
      setState(result.state);
      setMoved(result.moved);
      setTexts((t) => ({ ...t, [day]: "" }));
      setEntries([]);
      const skipped = current.length - usable.length + dropped;
      if (skipped > 0) setMessage({ ok: false, text: `${skipped === 1 ? "1 Zeile wurde" : `${skipped} Zeilen wurden`} weggelassen (keine Adresse gewählt oder mehr als 60 Zeilen).` });
    } catch (e) {
      setMessage({ ok: false, text: describeError(e) });
    } finally {
      setBusy(undefined);
    }
  }

  async function move(id: string, toDay: string, technicianId: string) {
    if (!company) return;
    const { state: next, affected } = moveStop(state, id, { day: toDay, technicianId });
    setState(next);
    setReplanning(new Set(affected.map((a) => a.technicianId)));
    let latest = next;
    try {
      for (const a of affected) {
        const tech = technicians.find((t) => t.id === a.technicianId);
        const input = tech && inputFor(tech, a.day);
        const tour = latest.days[a.day]?.find((t) => t.technicianId === a.technicianId);
        if (!input || !tour) continue;
        const stops = tour.stopIds.map((s) => stopInput(customers.get(s)!, company, a.day));
        latest = setTour(latest, a.day, await replanTour(gateway, input, stops, company.parking_minutes));
        setState(latest);
      }
    } catch (e) {
      setMessage({ ok: false, text: `Die Zeiten konnten nicht neu berechnet werden. ${describeError(e)}` });
    } finally {
      setReplanning(new Set());
    }
  }

  async function confirm() {
    if (!company) return;
    setBusy("speichern");
    setMessage(undefined);
    try {
      const appended = await saveWeek(
        supabase,
        state,
        customers,
        (techId, d) => {
          const t = technicians.find((x) => x.id === techId);
          const input = t && inputFor(t, d);
          if (!t || !input) return undefined;
          const end = resolvePlace(defaultEnd(t, branches), t, branches);
          return { start: input.start, ...(end && { end }) };
        },
        (c, d) => {
          const s = stopInput(c, company, d);
          return { ...(s.windowFrom && { windowFrom: s.windowFrom, windowTo: s.windowTo }) };
        },
      );
      await reload();
      const names = appended.map((a) => technicians.find((t) => t.id === a.technicianId)?.display_name ?? "Ein Techniker");
      setState(emptyWeek);
      setMoved([]);
      setMessage({
        ok: true,
        text: `Gespeichert.${appended.length ? ` Schon vorhandene Touren (${[...new Set(names)].join(", ")}): die Kunden wurden hinten angehängt.` : ""}`,
      });
    } catch (e) {
      setMessage({ ok: false, text: describeError(e) });
    } finally {
      setBusy(undefined);
    }
  }

  const chooseEntry = (id: string, choice: number | undefined) =>
    setEntries((all) =>
      all.map((e) => {
        if (e.id !== id) return e;
        const { choice: _old, ...rest } = e;
        return choice === undefined ? rest : { ...rest, choice };
      }),
    );

  return {
    week, day, setDay, changeWeek, selected, setSelected, text, setText, entries, chooseEntry,
    customers, state, moved, closeMoved: () => setMoved([]), busy, replanning, message, plan, move, confirm,
  };
}
