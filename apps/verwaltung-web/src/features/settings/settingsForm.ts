import type { BranchIcon } from "@maps/backend-client";
import type { AddressSuggestion } from "@maps/domain";

/** Leer = keine Nummer (null). Erlaubt sind Ziffern, Leerzeichen und + / - ( ), höchstens 40 Zeichen. */
export function phoneValue(text: string): string | null | undefined {
  const value = text.trim();
  if (value === "") return null;
  return /^\+?[\d\s/()-]{3,40}$/.test(value) && /\d{3}/.test(value.replace(/\D/g, "")) ? value : undefined;
}

export const PHONE_INVALID = "Die Telefonnummer sieht nicht richtig aus. Erlaubt sind Ziffern, Leerzeichen und + / - ( ).";

/** Zeile für `branches` aus dem Formular. Ohne neue Adresse bleibt die alte. */
export function branchFields(form: {
  readonly name: string;
  readonly companyLabel: string;
  readonly icon: BranchIcon;
  readonly logo: string | null;
  readonly phone: string | null;
  readonly address: AddressSuggestion | undefined;
}) {
  const { address } = form;
  return {
    name: form.name.trim(),
    company_label: form.companyLabel.trim() || null,
    icon: form.icon,
    logo: form.logo,
    phone: form.phone,
    ...(address && { address: address.label, lat: address.position.lat, lng: address.position.lng }),
  };
}
