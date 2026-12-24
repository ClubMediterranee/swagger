import { CataloguePlugin } from "@clubmed/swagger-ui-plugins/plugins/catalogue/catalogue.plugin";

import { SpecHeroBanner } from "./spec-hero-banner.component";

export const StandaloneLayoutPlugin = () => {
  return {
    components: {
      ...CataloguePlugin().components,
      HeroBanner: SpecHeroBanner
    }
  };
};
