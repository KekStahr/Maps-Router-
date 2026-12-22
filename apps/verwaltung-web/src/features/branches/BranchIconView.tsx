import { iconPaths } from "./branchIcons";
import { isValidLogo } from "./logo";

/** Kleines Symbol einer Filiale (Vorlage) oder deren Logo. */
export function BranchIconView({ icon, logo, size = 22 }: { readonly icon: string | null | undefined; readonly logo?: string | null | undefined; readonly size?: number }) {
  if (logo && isValidLogo(logo)) return <img src={logo} alt="" width={size} height={size} className="branch-logo" />;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: iconPaths(icon) }} />
  );
}
