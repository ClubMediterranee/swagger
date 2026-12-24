import { HeaderLogo } from "@clubmed/swagger-ui-plugins/plugins/catalogue/header-logo.component";
import { useConfig } from "@clubmed/ui/contexts/config.context";
import { PropsWithChildren } from "react";
import { useHref } from "react-router-dom";

// The swagger-ui-v3 portal shell (trident SidebarLayout header and main) without the sidebar.
// Wrapped in .swagger-ui: the standalone scopes its Tailwind utilities there.
// The page scrolls (no inner scroller), so the doc also works inside a host page.
export function Layout({ children }: PropsWithChildren) {
  const { config } = useConfig();
  const home = useHref("/");
  // the logo's own lettering reads "Club Med API": another app (appName) gets its name in text
  const label =
    config.appName && config.appName.toLowerCase() !== "api" ? [config.brandName, config.appName].filter(Boolean).join(" ") : undefined;
  const nav: { label: string; url: string }[] = (config.nav || []).filter(Boolean);

  return (
    <div className="swagger-ui">
      <div className="portal-shell min-h-screen flex flex-col bg-ultramarine">
        <header className="bg-ultramarine h-64 flex items-center justify-between gap-8 p-8 ps-20 md:px-24 text-white shrink-0">
          <HeaderLogo alt={label || "Club Med API"} href={home} version={config.version} label={label} />
          {nav.length > 0 && (
            <nav className="flex items-center gap-24 text-b3 font-semibold">
              {nav.map(({ label, url }) => (
                <a key={url} href={url} className="text-white hover:underline">
                  {label}
                </a>
              ))}
            </nav>
          )}
        </header>
        {/* the page scrolls, not main: no main padding above the stuck search bar (see .catalogue-search top) */}
        <main className="w-full min-w-0 flex-1 bg-white p-24 md:rounded-t-16 [--catalogue-sticky-top:-36px]">{children}</main>
      </div>
    </div>
  );
}
