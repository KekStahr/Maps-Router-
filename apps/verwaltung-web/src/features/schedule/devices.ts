import type { Device } from "../../data/rows";

export const DEVICES: readonly { readonly id: Device; readonly label: string }[] = [
  { id: "waschmaschine", label: "Waschmaschine" },
  { id: "spuelmaschine", label: "Spülmaschine" },
  { id: "kuehlschrank", label: "Kühlschrank" },
  { id: "trockner", label: "Trockner" },
  { id: "herd", label: "Herd" },
  { id: "sonstiges", label: "Sonstiges" },
];

export const deviceLabel = (device: Device): string => DEVICES.find((d) => d.id === device)?.label ?? device;
