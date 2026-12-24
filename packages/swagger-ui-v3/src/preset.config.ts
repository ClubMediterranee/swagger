import { patchSwagger } from "./utils/patch-swagger";

export const presetConfig = {
  disableBrowserCache: true,
  plugins: ["StandaloneLayoutPlugin", "TopBarPlugin", "RequestSnippetGeneratorPlugin"],
  contact: "mailto:lvisdigiapi@clubmed.com",
  deepLinking: false,
  oauth: {
    usePkceWithAuthorizationCodeGrant: true,
    allowedFlows: [
      "implicit",
      "authorization_code",
      {
        flow: "client_credentials",
        names: ["go"],
        scopes: ["pms", "dm"]
      }
    ],
    allowedScopes: ["openid", "email", "profile", "api_admin"],
    defaultSelectedScopes: ["openid", "email", "profile"]
  },
  persistAuthorization: false,
  requestSnippetsEnabled: true,
  requestSnippets: {
    generators: {
      node_axios: {
        title: "Axios",
        syntax: "javascript"
      },
      node_fetch: {
        title: "Fetch",
        syntax: "javascript"
      },
      node_native: {
        title: "NodeJs Native",
        syntax: "javascript"
      }
    }
  },
  responseInterceptor: (response: any) => {
    if (response.url.includes("/swagger.json")) {
      // Modify the response to include a custom property

      response.body = patchSwagger(response.body);
      response.text = JSON.stringify(response.body, null, 2);
    }
    return response;
  }
};
