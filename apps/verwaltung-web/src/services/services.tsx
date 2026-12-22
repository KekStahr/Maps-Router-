import { createGatewayClient, type GatewayClient } from "@maps/backend-client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext } from "react";
import type { Env } from "./env";

export interface Services {
  readonly supabase: SupabaseClient;
  readonly gateway: GatewayClient;
}

/** Ein Supabase-Client und ein Gateway-Client für die ganze Seite. Das Token kommt aus der Sitzung. */
export function createServices(env: Env): Services {
  const supabase = createClient(env.supabaseUrl, env.supabaseKey);
  const gateway = createGatewayClient({
    baseUrl: env.gatewayUrl,
    getAccessToken: async () => (await supabase.auth.getSession()).data.session?.access_token,
  });
  return { supabase, gateway };
}

export const ServicesContext = createContext<Services | undefined>(undefined);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error("ServicesContext fehlt");
  return services;
}
