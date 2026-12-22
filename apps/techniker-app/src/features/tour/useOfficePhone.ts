import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";

/** Telefonnummer des Büros (companies.phone; die Datenbank zeigt nur die eigene Firma). */
export function useOfficePhone(): string | null {
  const [phone, setPhone] = useState<string | null>(null);
  useEffect(() => {
    void supabase
      .from("companies")
      .select("phone")
      .maybeSingle()
      .then(({ data }) => setPhone(data?.phone ?? null));
  }, []);
  return phone;
}
