import { fromJS, Map } from "immutable";
import { describe, expect, it } from "vitest";

import { isAdminFilterEnabled, opsAdvancedFilter } from "./ops-filter";

function taggedOps() {
  return fromJS({
    bookings: {
      operations: [
        { path: "/v0/bookings", method: "get", operation: {} },
        { path: "/v0/easy_arrival", method: "get", operation: { "x-hidden": true } },
        { path: "/v0/old", method: "get", operation: { deprecated: true } }
      ]
    },
    customers: {
      operations: [{ path: "/v0/gm_feedback", method: "get", operation: { "x-hidden": true } }]
    },
    admin: {
      operations: [{ path: "/v0/versions", method: "get", operation: {} }]
    }
  });
}

function listed(filters: Record<string, boolean>) {
  return opsAdvancedFilter(taggedOps(), Map(filters))
    .map((tagObj: any) =>
      tagObj
        .get("operations")
        .map((op: any) => op.get("path"))
        .toArray()
    )
    .toJS();
}

describe("opsAdvancedFilter", () => {
  it("hides the x-hidden, deprecated and admin operations by default", () => {
    expect(listed({})).toEqual({ bookings: ["/v0/bookings"] });
  });

  it("shows the x-hidden operations under their tag with the hidden filter only", () => {
    expect(listed({ hidden: true })).toEqual({
      bookings: ["/v0/bookings", "/v0/easy_arrival"],
      customers: ["/v0/gm_feedback"]
    });
  });

  it("shows the admin group with the admin filter only", () => {
    expect(listed({ admin: true })).toEqual({ bookings: ["/v0/bookings"], admin: ["/v0/versions"] });
  });

  it("shows the admin group like any other tag when adminFilter is off", () => {
    expect(
      opsAdvancedFilter(taggedOps(), Map({ admin: false }), false)
        .keySeq()
        .toArray()
    ).toEqual(["bookings", "admin"]);
  });

  it("combines the hidden, admin and deprecated filters independently", () => {
    expect(listed({ hidden: true, admin: true, deprecated: true })).toEqual({
      bookings: ["/v0/bookings", "/v0/easy_arrival", "/v0/old"],
      customers: ["/v0/gm_feedback"],
      admin: ["/v0/versions"]
    });
  });
});

describe("isAdminFilterEnabled", () => {
  it("is on unless SwaggerUIConfiguration sets adminFilter to false", () => {
    window.SwaggerUIConfiguration = {};
    expect(isAdminFilterEnabled()).toBe(true);

    window.SwaggerUIConfiguration = { adminFilter: false };
    expect(isAdminFilterEnabled()).toBe(false);

    delete window.SwaggerUIConfiguration;
  });
});
