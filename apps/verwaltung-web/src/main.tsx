// Zuerst: merkt sich einen Einladungs-Link, bevor supabase-js ihn aus der Adresse entfernt.
import "./services/inviteLink";
import "@fontsource-variable/manrope";
import "./styles/base.css";
import "./styles/buttons.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { MissingEnv } from "./MissingEnv";
import { readEnv } from "./services/env";
import { createServices } from "./services/services";
import { applyTokens } from "./styles/applyTokens";

applyTokens();
const env = readEnv(import.meta.env);
const root = createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <StrictMode>{env.ok ? <App services={createServices(env.env)} /> : <MissingEnv missing={env.missing} />}</StrictMode>,
);

