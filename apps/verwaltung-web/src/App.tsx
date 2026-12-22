import { AuthGate } from "./features/auth/AuthGate";
import { ServicesContext, type Services } from "./services/services";
import { Workspace } from "./Workspace";
import "./styles/layout.css";

export function App({ services }: { services: Services }) {
  return (
    <ServicesContext.Provider value={services}>
      <AuthGate>{(signedIn) => <Workspace {...signedIn} />}</AuthGate>
    </ServicesContext.Provider>
  );
}
