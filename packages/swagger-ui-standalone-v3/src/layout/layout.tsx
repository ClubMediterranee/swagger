import { HeaderLogo } from "@clubmed/swagger-ui-plugins/plugins/catalogue/header-logo.component";
import { useConfig } from "@clubmed/ui/contexts/config.context";
import React, { PropsWithChildren } from "react";

const Footer = React.lazy(() => import("@clubmed/ui/organisms/Footer/Footer"));

// The swagger-ui-v3 portal shell (trident SidebarLayout header and main) without the sidebar.
// Wrapped in .swagger-ui: the standalone scopes its Tailwind utilities there.
export function Layout({ children }: PropsWithChildren) {
  const { config } = useConfig();

  return (
    <div className="swagger-ui">
      <div className="portal-shell h-screen overflow-clip flex flex-col bg-ultramarine">
        <header className="bg-ultramarine h-64 flex items-center justify-between gap-8 p-8 ps-20 md:px-24 text-white shrink-0">
          <HeaderLogo alt="Home" href="/" version={config.version} />
        </header>
        <main className="w-full min-w-0 flex-1 bg-white p-24 overflow-auto md:rounded-t-16">
          {children}
          {config.footer ? <Footer {...config.footer} /> : null}
        </main>
      </div>
    </div>
  );
}
