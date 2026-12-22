import type { LatLng } from "@maps/domain";
import { createContext, useContext } from "react";

const AddressBias = createContext<LatLng | undefined>(undefined);

/** Mittelpunkt für die Adresssuche (Hauptadresse der Firma): Treffer in der Nähe kommen zuerst. */
export const AddressBiasProvider = AddressBias.Provider;
export const useAddressBias = () => useContext(AddressBias);
