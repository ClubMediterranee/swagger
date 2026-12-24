import { CataloguePlugin } from "@clubmed/swagger-ui-plugins/plugins/catalogue/catalogue.plugin";

import { DocHeroBanner } from "./doc-hero-banner.component";
import { RouterLink } from "./router-link.component";

export const StandaloneLayoutPlugin = () => {
  return {
    components: {
      ...CataloguePlugin().components,
      HeroBanner: DocHeroBanner,
      RouterLink
    }
  };
};
