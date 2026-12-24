import { describe, expect, it } from "vitest";

import { patchSwagger } from "./patch-swagger";

describe("patchSwagger", () => {
  it("escapes the spec values it renders as HTML", () => {
    const spec = {
      paths: {
        "/a": {
          get: {
            "x-tags": ["oidc-go", "<img src=x onerror=alert(1)>"],
            "x-deprecated": { route: "/b", method: "GET", href: "javascript:alert(1)", date: "2027-01-01", discussion_id: "1" },
            externalDocs: { url: "javascript:alert(2)", description: "<script>x</script>" }
          }
        }
      }
    };

    const { description } = patchSwagger(spec).paths["/a"].get;

    expect(description).toContain(">Go login</span>");
    expect(description).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(description).toContain("&lt;script&gt;x&lt;/script&gt;");
    expect(description).not.toMatch(/<img|<script|javascript:/);
  });
});
