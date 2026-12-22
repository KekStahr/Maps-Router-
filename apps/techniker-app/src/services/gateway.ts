import { createGatewayClient } from "@maps/backend-client";
import { env } from "./env";
import { supabase } from "./supabase";

export const gateway = createGatewayClient({
  baseUrl: env.gatewayUrl || "https://missing.invalid",
  getAccessToken: async () => (await supabase.auth.getSession()).data.session?.access_token,
});
