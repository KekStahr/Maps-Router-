import { GatewayError, type GatewayClient } from "@maps/backend-client";
import type { AddressSuggestion, LatLng } from "@maps/domain";
import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 250;
const MIN_LENGTH = 3;

export interface SuggestionState {
  readonly items: readonly AddressSuggestion[];
  /** Zu welchem Suchtext die Vorschläge gehören. Enter darf nur bei gleichem Text hinzufügen. */
  readonly forQuery: string;
  readonly loading: boolean;
  readonly error?: string;
}

/** Vorschläge mit 250 ms Verzögerung. Veraltete Anfragen werden abgebrochen. */
export function useAddressSuggestions(gateway: GatewayClient, text: string, near: LatLng | undefined) {
  const [state, setState] = useState<SuggestionState>({ items: [], forQuery: "", loading: false });
  const nearRef = useRef(near);
  useEffect(() => {
    nearRef.current = near;
  }, [near]);

  useEffect(() => {
    const query = text.trim();
    if (query.length < MIN_LENGTH) {
      setState({ items: [], forQuery: query, loading: false });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState((s) => ({ items: s.items, forQuery: s.forQuery, loading: true }));
      gateway
        .suggestAddresses(query, nearRef.current, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) setState({ items, forQuery: query, loading: false });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          const message = error instanceof GatewayError ? error.message : "Die Adresssuche hat nicht geklappt.";
          setState({ items: [], forQuery: query, loading: false, error: message });
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [gateway, text]);

  return state;
}
