// A small OAS 3 spec: 3 categories of 10 routes, one server, a Bearer and an OAuth2 scheme.
const tags = ["Pets", "Stores", "Users"];

const paths: Record<string, any> = {};
for (const tag of tags) {
  const base = `/${tag.toLowerCase()}`;
  for (let i = 1; i <= 10; i++) {
    paths[`${base}/resource-${i}`] = {
      get: { tags: [tag], summary: `Read ${tag} resource ${i}`, responses: { 200: { description: "OK" } } }
    };
  }
}
paths["/pets/resource-1"].post = {
  tags: ["Pets"],
  summary: "Vaccinate a pet",
  operationId: "vaccinations",
  responses: { 201: { description: "Created" } }
};

export const spec = {
  openapi: "3.0.3",
  info: { title: "E2E Pets API", version: "1.2.3", description: "Routes used by the end-to-end tests." },
  servers: [{ url: "https://api.example.test", description: "Example API" }],
  tags: tags.map((name) => ({ name })),
  paths,
  security: [{ bearer_jwt: [] }, { bearer_gm: ["openid"] }],
  components: {
    securitySchemes: {
      bearer_jwt: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      bearer_gm: {
        type: "oauth2",
        flows: {
          implicit: {
            authorizationUrl: "https://auth.example.test/authorize",
            // both apps only offer these scopes (oauth.allowedScopes), openid/email/profile preselected
            scopes: { openid: "OpenID", email: "Email", profile: "Profile", api_admin: "Admin APIs" }
          }
        }
      }
    }
  }
};

// 30 GET routes plus the POST on /pets/resource-1
export const ROUTES = 31;
