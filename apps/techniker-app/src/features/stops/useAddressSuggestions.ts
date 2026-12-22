import type { AddressSuggestion, LatLng } from "@maps/domain";
import { useEffect, useMemo, useRef, useState } from "react";
import { gateway } from "../../services/gateway";
import { errorText } from "../../ui/errorText";
import { createLatestSearch } from "./latestSearch";

const MIN_LENGTH = 3;

/** Vorschläge beim Tippen: 250 ms warten, alte Anfragen abbrechen, nur den neuesten Text annehmen. */
export function useAddressSuggestions(query: string, near: LatLng | undefined) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const nearRef = useRef(near);
  nearRef.current = near;

  const search = useMemo(
    () =>
      createLatestSearch(
        (q, signal) => gateway.suggestAddresses(q, nearRef.current, signal),
        (_q, result) => {
          setSuggestions(result);
          setError(null);
        },
        (e) => setError(errorText(e)),
      ),
    [],
  );

  useEffect(() => {
    const text = query.trim();
    if (text.length < MIN_LENGTH) {
      search.cancel();
      setSuggestions([]);
      return;
    }
    search.run(text);
  }, [query, search]);
  useEffect(() => search.cancel, [search]);

  return { suggestions, error };
}
