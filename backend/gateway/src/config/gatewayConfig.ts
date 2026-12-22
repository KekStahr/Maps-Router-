/** Woher Routen und Reihenfolge kommen: Geoapify (kostenlos testen) oder eigene Server (später). */
export type RoutingProvider = "geoapify" | "selfhosted";

/** Alle Einstellungen des Gateways, aus Umgebungsvariablen gelesen und geprüft. */
export interface GatewayConfig {
  readonly port: number;
  /** Ohne Schrägstrich am Ende, z. B. "https://abc.supabase.co". */
  readonly supabaseUrl: string;
  readonly routingProvider: RoutingProvider;
  /** Pflicht bei `selfhosted`. */
  readonly valhallaUrl?: string;
  readonly vroomUrl?: string;
  /** Pflicht bei `geoapify`, sonst optional (Adresssuche). */
  readonly geoapifyApiKey?: string;
  readonly photonUrl?: string;
  /** Web-Adressen der Verwaltung für CORS, leer = kein Browser-Zugriff. */
  readonly webOrigins: readonly string[];
}
