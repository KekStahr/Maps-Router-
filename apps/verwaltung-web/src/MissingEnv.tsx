/** Statt einer leeren Seite: sagt, welche Einstellungen fehlen. */
export function MissingEnv({ missing }: { missing: readonly string[] }) {
  return (
    <main className="center-page">
      <div className="auth-form">
        <h1>Einstellungen fehlen</h1>
        <p>Die Verwaltung kann nicht starten, weil diese Einstellungen leer sind:</p>
        <ul>
          {missing.map((name) => (
            <li key={name}>
              <code>{name}</code>
            </li>
          ))}
        </ul>
        <p>Sie gehören in die Datei .env (Vorlage: .env.example). Danach den Server neu starten.</p>
      </div>
    </main>
  );
}
