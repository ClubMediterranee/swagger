import moment from "moment";

const LABELS: Record<string, { label: string }> = {
  "oidc-gm-quick-login": { label: "Gm quick login" },
  "oidc-gm-full-login": { label: "Gm full login" },
  "oidc-go": { label: "Go login" },
  "oidc-partners": { label: "Partners login" }
};

// spec values end up in markdown rendered as raw HTML (useUnsafeMarkdown): escape them
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// only http(s) and relative links: no javascript: URLs from the spec
const safeHref = (url: unknown) => (/^(https?:|\/|#)/i.test(String(url ?? "")) ? escapeHtml(url) : "#");

const trim = (str: string) =>
  str
    .split("\n")
    .map((line: string) => line.trim())
    .join("\n");

// @ts-ignore
export function patchSwagger(spec: any): any {
  // Fixing the type of arrival_date parameter in suggestions endpoint
  // TODO remove this when the backend is fixed
  spec.paths["/v0/products/{product_id}/suggestions"]?.["get"]?.parameters?.forEach((param: any) => {
    if (param.name === "arrival_date") {
      delete param.type;
      param.schema.type = "string";
    }
  });

  Object.values(spec.paths).forEach((methods: any) => {
    Object.values(methods).forEach((operation: any) => {
      operation.description = operation.description || "";
      let before = "";

      if (operation["x-tags"]) {
        before = trim(xTags(operation["x-tags"]));
      }

      if (operation["x-deprecated"]) {
        before += trim(deprecated(operation["x-deprecated"]));
      }

      if (before) {
        operation.description = (before + "\n\n" + operation.description).trim();
      }

      if (operation.externalDocs) {
        operation.description += "\n\n" + trim(externalDocs(operation.externalDocs));
        operation.externalDocs = undefined;
      }
    });
  });

  return spec;
}

function xTags(xTags: string[]) {
  const items = xTags
    .map(
      (tag: string) =>
        // markup of the trident-ui Tag (sand), as on the API portal: the markdown is HTML, not React
        `<span role="note" data-name="Tag" class="box-border inline-flex items-center justify-center gap-x-4 whitespace-nowrap rounded-pill border align-middle font-sans font-semibold px-16 py-6 border-sand bg-sand text-black text-b5">${escapeHtml(LABELS[tag]?.label || tag)}</span>`
    )
    .join("");

  return `<div class="doc-tags flex flex-wrap gap-8">${items}</div>`;
}

function externalDocs(externalDocs: { url: string; description: string }): string {
  return `<div class="bg-white p-8 mt-8 rounded-8">
    <h4 class="font-serif">For more details</h4>
    <ul class="pl-4 mb-1">
        <li class="">
            <a href="${safeHref(externalDocs.url)}" target="_blank" rel="noopener" class="underline">${escapeHtml(externalDocs.description || externalDocs.url)}</a>
        </li>
    </ul>
  </div>`;
}

function deprecated(depreciation: any): string {
  if (!depreciation.route) {
    return `<div class="bg-white p-8 mt-8 rounded-8 border-2 text-red border-red">
    <h4 class="font-bold uppercase text-md mb-2">Deprecated route</h4>
    <div>
        This route will be removed on <strong>${escapeHtml(depreciation.removingDate)}</strong>.
    </div>
</div>`;
  }

  return `<div class="bg-white p-8 mt-8 rounded-8 border-2 text-red border-red">
    <h4 class="font-bold uppercase text-md mb-2">Deprecated route</h4>
    <div>
        Use <a href="${safeHref(depreciation.href)}">${escapeHtml(depreciation.method)} ${escapeHtml(depreciation.route)}</a> instead.
        This route will be removed on <strong>${moment(depreciation.date).format("DD/MM/YYYY")}</strong>.
        <br />See more details on our migration note <strong><a href="https://portal.api.clubmed/migration-notes/${encodeURIComponent(depreciation.discussion_id)}" target="_blank">here</a></strong>.
    </div>
</div>`;
}
