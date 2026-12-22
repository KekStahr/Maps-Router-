# shell
Rahmen des Hauptbildschirms.

| Datei | Was sie tut |
|---|---|
| `Panel.tsx` | Schwebende Glasfläche, Kopf klappt sie ein und aus |
| `ProfileBar.tsx` | Unten links: Kürzel, Firma, Name als ein Knopf, der das Menü öffnet (Klick, Enter, Leertaste) |
| `useHoverMenu.ts` | Maus: Darüberfahren öffnet, Verlassen von Feld und Menü schließt nach 300 ms; Touch und Tastatur nur per Klick; bleibt offen, solange in einem Eingabefeld des Menüs getippt wird |

`hoverState.ts`: Nach Klick oder Taste im Menü schließt Mausverlassen es nicht, bis der Zeiger wieder drin war; Escape und Klick daneben schließen immer (getestet).
