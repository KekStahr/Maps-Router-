import type { EndFrom } from "@maps/backend-client";
import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { centralPhone } from "../day-plan/stopMenu";

export interface CompanyRules {
  /** Zentrale: Telefon der eigenen Filiale, sonst des Büros. */
  readonly centralPhone: string | null;
  readonly mayRetry: boolean;
  readonly maySkip: boolean;
  /** Tagesende laut Profil. */
  readonly endFrom: EndFrom;
  readonly endBranch: { readonly id: string; readonly name: string } | null;
}

/** Standard wie in der Datenbank: beides erlaubt. Die Datenbank prüft trotzdem selbst. */
const DEFAULT: CompanyRules = { centralPhone: null, mayRetry: true, maySkip: true, endFrom: "zuhause", endBranch: null };

interface BranchLite {
  readonly id: string;
  readonly name: string;
  readonly phone: string | null;
}

/** Firmenregeln, Zentrale und Tagesende (die Datenbank zeigt nur die eigene Firma und das eigene Profil). */
export function useCompanyRules(userId: string): CompanyRules {
  const [rules, setRules] = useState(DEFAULT);
  useEffect(() => {
    void Promise.all([
      supabase.from("companies").select("phone, office_phone, tech_may_retry, tech_may_skip").maybeSingle(),
      supabase.from("profiles").select("branch_id, end_from, end_branch_id").eq("id", userId).maybeSingle(),
      supabase.from("branches").select("id, name, phone").order("created_at").order("id"),
    ]).then(([company, profile, branches]) => {
      const c = company.data as { phone?: string | null; office_phone?: string | null; tech_may_retry?: boolean; tech_may_skip?: boolean } | null;
      const p = profile.data as { branch_id?: string | null; end_from?: string | null; end_branch_id?: string | null } | null;
      const list = (branches.data ?? []) as BranchLite[];
      // Ohne eigene Filiale gilt die erste (Hauptadresse), wie in Einstellungen und Verwaltung.
      const pick = (id: string | null | undefined) => list.find((b) => b.id === id) ?? list[0] ?? null;
      const own = pick(p?.branch_id);
      const end = pick(p?.end_branch_id);
      setRules({
        centralPhone: centralPhone(own?.phone, c?.office_phone, c?.phone),
        mayRetry: c?.tech_may_retry !== false,
        maySkip: c?.tech_may_skip !== false,
        endFrom: p?.end_from === "firma" ? "firma" : "zuhause",
        endBranch: end && { id: end.id, name: end.name },
      });
    });
  }, [userId]);
  return rules;
}
