/** Gleiche Einstellungen für jeden Client (Valhalla, VROOM, Photon). */
export interface ClientOptions {
  /** Adresse des Servers ohne Schrägstrich am Ende, z. B. "https://valhalla.example.de". */
  readonly baseUrl: string;
  /** Eigene fetch-Funktion, vor allem für Tests. Standard: globales `fetch`. */
  readonly fetch?: typeof fetch;
}
