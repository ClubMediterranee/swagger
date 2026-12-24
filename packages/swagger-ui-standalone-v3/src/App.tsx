import { useSwaggerUI } from "@clubmed/swagger-ui-plugins/hooks/use-swagger-ui.hook";
import { FiltersPlugin } from "@clubmed/swagger-ui-plugins/plugins/filter/filters.plugin";
import { RequestSnippetGeneratorPlugin } from "@clubmed/swagger-ui-plugins/plugins/request-snippets/request-snippets.plugin";
import { DeviceProvider } from "@clubmed/trident-ui/contexts/Device";
import { ConfigContext } from "@clubmed/ui/contexts/config.context";
import { useState } from "react";
import SwaggerUI, { SwaggerUIProps } from "swagger-ui-react";

import { Layout } from "./layout/layout";
import { StandaloneLayoutPlugin } from "./layout/standalone-layout.plugin";

function App() {
  const initial = useSwaggerUI({
    overridePlugins: [StandaloneLayoutPlugin],
    plugins: [FiltersPlugin, StandaloneLayoutPlugin, RequestSnippetGeneratorPlugin]
  });

  const [config, setConfig] = useState<SwaggerUIProps & Record<string, any>>(() => ({
    ...initial,
    search: new URLSearchParams(window.location.search).get("search") || "",
    showServers: true
  }));

  return (
    <DeviceProvider device="all">
      <ConfigContext.Provider value={{ config, setConfig }}>
        <Layout>
          {/* @ts-ignore */}
          <SwaggerUI {...(config as SwaggerUIProps)} tryItOutEnabled={true} />
        </Layout>
      </ConfigContext.Provider>
    </DeviceProvider>
  );
}

export default App;
