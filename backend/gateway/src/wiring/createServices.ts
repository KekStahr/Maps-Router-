import type { GatewayConfig } from "../config/gatewayConfig";
import { createGeoapifyServices } from "./createGeoapifyServices";
import { createSelfhostedServices } from "./createSelfhostedServices";
import { createTimeoutFetch } from "./createTimeoutFetch";
import type { GatewayServices } from "./gatewayServices";

/** Kaltstart auf dem Gratis-Plan und kleine Server sind langsam: großzügiges Limit. */
const UPSTREAM_TIMEOUT_MS = 20_000;

/** Wählt je `ROUTING_PROVIDER` die Anbieter (Geoapify oder eigene Server). */
export function createServices(config: GatewayConfig): GatewayServices {
  const timeoutFetch = createTimeoutFetch(UPSTREAM_TIMEOUT_MS);
  return config.routingProvider === "selfhosted"
    ? createSelfhostedServices(config, timeoutFetch)
    : createGeoapifyServices(config, timeoutFetch);
}
