import { telHref } from "./telHref";

export function PhoneLink({ phone }: { phone: string }) {
  return (
    <a className="phone-link" href={telHref(phone)} aria-label={`Anrufen: ${phone}`}>
      {phone}
    </a>
  );
}
