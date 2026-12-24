/* eslint vitest/expect-expect: ["error", { "assertFunctionNames": ["expect", "eventually"] }] */
import path from "node:path";
import { fileURLToPath } from "node:url";

import { type Browser, chromium, type Page } from "playwright";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { ROUTES, spec } from "./fixtures/spec";

const packages = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages");

async function serve(name: string, port: number) {
  const root = path.join(packages, name);
  const server = await createServer({
    root,
    configFile: path.join(root, "vite.config.mts"),
    logLevel: "error",
    server: { port, strictPort: true, host: "127.0.0.1" }
  });
  await server.listen();
  return server;
}

let browser: Browser;
const servers: ViteDevServer[] = [];

beforeAll(async () => {
  // CI (the e2e job and the release, which runs test:e2e too) uses the runner's Google Chrome
  browser = await chromium.launch({ channel: process.env.E2E_CHROME_CHANNEL || (process.env.CI ? "chrome" : undefined) });
  servers.push(await serve("swagger-ui-standalone-v3", 5284), await serve("swagger-ui-v3", 5283));
});

afterAll(async () => {
  await browser?.close();
  await Promise.all(servers.map((server) => server.close()));
});

async function open(url: string, json: object = spec): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  // serve the fixture in place of the spec the page asks for (no network)
  await page.route("**/swagger.json", (route) => route.fulfill({ json }));
  await page.goto(url);
  await page.locator(".catalogue-results-toolbar [role=status]").waitFor({ timeout: 90_000 });
  return page;
}

// retry until the page shows the expected value (the UI updates asynchronously)
function eventually<T>(read: () => Promise<T>, expected: T) {
  return vi.waitFor(async () => expect(await read()).toEqual(expected), { timeout: 10_000, interval: 100 });
}

const count = (page: Page) => page.locator(".catalogue-results-toolbar [role=status]");
const search = (page: Page) => page.locator("form.catalogue-search");

// the portal (v3) scrolls its main, the standalone scrolls the page
async function scrollMain(page: Page, top: number) {
  await page.locator("main").evaluate((main, y) => {
    const scroller = getComputedStyle(main).overflowY === "visible" ? window : main;
    scroller.scrollTo(0, y);
  }, top);
}

describe.each([
  { app: "standalone", url: "http://127.0.0.1:5284/", servers: true },
  { app: "swagger-ui-v3", url: "http://127.0.0.1:5283/", servers: false }
])("API catalogue ($app)", ({ url, servers: showsServers }) => {
  let page: Page;

  beforeAll(async () => {
    page = await open(url);
  });

  afterAll(async () => {
    await page?.close();
  });

  it("lists every route of the spec", async () => {
    await eventually(() => count(page).textContent(), `${ROUTES} endpoints`);
  });

  it(`${showsServers ? "shows" : "hides"} the servers select in the search bar`, async () => {
    expect(await search(page).locator("select#servers").count()).toBe(showsServers ? 1 : 0);
  });

  it("searches routes, needs 3 characters and clears the search", async () => {
    const input = page.locator("#catalogue-query");
    const submit = search(page).getByRole("button", { name: "Search", exact: true });

    await input.fill("ab");
    expect(await submit.isDisabled()).toBe(true);

    await input.fill("vaccinate");
    await submit.click();
    await eventually(() => count(page).textContent(), "1 endpoint");

    await search(page).getByRole("button", { name: "Clear search" }).click();
    await eventually(() => count(page).textContent(), `${ROUTES} endpoints`);
  });

  it("filters by category and resets the criteria", async () => {
    const filters = page.locator("aside.catalogue-filters");

    await filters.getByRole("button", { name: "Stores" }).click();
    await eventually(() => count(page).textContent(), "10 endpoints");

    await filters.getByRole("button", { name: "Reset criteria" }).click();
    await eventually(() => count(page).textContent(), `${ROUTES} endpoints`);
  });

  it("condenses the search bar once it sticks, with an Authorize button", async () => {
    const authorize = search(page).getByRole("button", { name: "Authorize" });
    // earlier searches scroll the results into view
    await scrollMain(page, 0);
    await eventually(() => search(page).getAttribute("data-stuck"), "false");
    expect(await authorize.count()).toBe(0);

    await scrollMain(page, 1200);
    await eventually(() => search(page).getAttribute("data-stuck"), "true");
    expect(await authorize.count()).toBe(1);

    await scrollMain(page, 0);
    await eventually(() => search(page).getAttribute("data-stuck"), "false");
    expect(await authorize.count()).toBe(0);
  });

  it("opens the authorize popin with every scheme and pops the scope checks in", async () => {
    await page.locator(".catalogue-results-toolbar").getByRole("button", { name: "Authorize" }).click();

    const tabs = page.getByRole("tab");
    await eventually(async () => (await tabs.allTextContents()).sort(), ["Bearer JWT", "OAuth GM"]);

    await tabs.filter({ hasText: "OAuth GM" }).click();
    const check = page.locator('[data-name="Checkbox"]:has(input[value="api_admin"]) > input + span');
    const scale = () => check.evaluate((el) => getComputedStyle(el).transform);

    await eventually(scale, "matrix(0.5, 0, 0, 0.5, 0, 0)");
    await page.locator('label:has(input[value="api_admin"])').click();
    await eventually(scale, "matrix(1, 0, 0, 1, 0, 0)");

    await page.getByRole("button", { name: "Close" }).click();
    await eventually(() => page.locator(".auth-btn-wrapper").count(), 0);
  });
});

describe("API catalogue (standalone, other specs)", () => {
  const url = "http://127.0.0.1:5284/";

  it("names the app of the page next to the logo", async () => {
    const page = await open(url);
    expect(await page.locator("header a").first().getAttribute("aria-label")).toBe("ClubMed Dataviz");
    await page.close();
  });

  it("puts the Swagger 2 schemes select in the search bar", async () => {
    const { openapi, servers, components, ...rest } = spec;
    const swagger2 = {
      ...rest,
      swagger: "2.0",
      host: "api.example.test",
      schemes: ["https", "http"],
      securityDefinitions: {},
      security: []
    };
    const page = await open(url, swagger2);
    expect(await search(page).locator("select#schemes").count()).toBe(1);
    await page.close();
  });

  it("keeps server variables out of the search bar", async () => {
    const withVariables = {
      ...spec,
      servers: [{ url: "https://{env}.example.test", variables: { env: { default: "api", enum: ["api", "staging"] } } }]
    };
    const page = await open(url, withVariables);
    expect(await page.locator(".catalogue-servers select#servers").count()).toBe(1);
    expect(await search(page).locator("select#servers").count()).toBe(0);
    await page.close();
  });
});
