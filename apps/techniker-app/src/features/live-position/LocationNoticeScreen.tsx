import { useAction } from "../../ui/useAction";
import { MessageScreen } from "../../ui/MessageScreen";

interface Props {
  /** Bestätigt den Hinweis in der Datenbank. Beim erneuten Ansehen weglassen. */
  readonly onConfirm?: () => Promise<void>;
  readonly onClose?: () => void;
}

const TEXT =
  "Dein Standort wird ab „Losfahren“ gesendet.\n\n" +
  "Aus ist er bei „Nach Hause“ oder bei der Ankunft an der Filiale. Dein Heimweg wird nie gesendet.\n\n" +
  "Sehen können ihn das Büro und die Kollegen deiner Firma.\n\n" +
  "Gespeichert wird nur die aktuelle Position, kein Fahrtverlauf. Meldungen ans Büro werden nach höchstens 30 Tagen gelöscht.";

/** Information zur Kenntnisnahme (keine Einwilligung): vor der ersten Standort-Abfrage und später jederzeit abrufbar. */
export function LocationNoticeScreen({ onConfirm, onClose }: Props) {
  const confirm = useAction(onConfirm ?? (async () => undefined));
  const buttons = [
    ...(onConfirm ? [{ label: confirm.busy ? "Einen Moment…" : "Verstanden", onPress: () => void confirm.run() }] : []),
    ...(onClose ? [{ label: "Zurück", onPress: onClose, secondary: !!onConfirm }] : []),
  ];
  return (
    <MessageScreen
      title="Wann wird mein Standort gesendet?"
      text={confirm.error ? `${TEXT}\n\n${confirm.error}` : TEXT}
      buttons={buttons}
    />
  );
}
