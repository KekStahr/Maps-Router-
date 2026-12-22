import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgtap } from "@electric-sql/pglite-pgtap";
import { afterAll, beforeAll, expect, test } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const list = (path: string) => readdirSync(new URL(path, import.meta.url)).sort();

/** Echtes Postgres im Prozess: Migrationen und Beispieldaten einspielen, dann jede pgTAP-Datei ausführen. */
let db: PGlite;
beforeAll(async () => {
  db = await PGlite.create({ extensions: { pgtap } });
  await db.exec(read("./supabaseStub.sql"));
  for (const file of list("../migrations/")) await db.exec(read(`../migrations/${file}`));
  await db.exec(read("../seed.sql"));
  // Die Tests zählen Zeilen: Beispieldaten nur einspielen (Prüfung), dann wieder leeren.
  await db.exec("truncate auth.users, public.companies cascade");
}, 60_000);
afterAll(() => db?.close());

test.each(list("../tests/"))("%s", async (file) => {
  const results = await db.exec(read(`../tests/${file}`));
  const lines = results.flatMap((r) => r.rows.flatMap((row) => Object.values(row).map(String)));
  const planned = Number(lines.find((line) => line.startsWith("1.."))?.slice(3));

  expect(lines.filter((line) => line.startsWith("not ok") || line.startsWith("#"))).toEqual([]);
  expect(planned).toBeGreaterThan(0);
  expect(lines.filter((line) => line.startsWith("ok "))).toHaveLength(planned);
});
