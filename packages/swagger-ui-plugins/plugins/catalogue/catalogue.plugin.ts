import CatalogueLayout from "./catalogue-layout.component";
import CatalogueStandaloneLayout from "./catalogue-standalone-layout.component";

// trident v2 pro API catalogue (search, category filters, route cards), shared by swagger-ui-v3 and the standalone
export const CataloguePlugin = () => {
  return {
    components: {
      BaseLayout: CatalogueLayout,
      StandaloneLayout: CatalogueStandaloneLayout
    }
  };
};
