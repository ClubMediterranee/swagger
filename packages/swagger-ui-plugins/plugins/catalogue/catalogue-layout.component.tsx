import { Button } from "@clubmed/trident-ui/ui/buttons/Button";
import { useConfig } from "@clubmed/ui/contexts/config.context";
import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { System } from "../../interfaces/System";
import { OperationsLoading } from "../layout/operations-loading.component";
import { countOperations } from "./catalogue-filters";
import { CatalogueFilterDrawer, CatalogueFilters, useCatalogueFilters } from "./catalogue-filters.component";

// The element that scrolls the catalogue: the portal's main, or the page itself when main grows with it
// (the standalone embedded in a host page).
export function scrollParent(el: Element): HTMLElement | null {
  const main = el.closest("main");
  return main && /auto|scroll/.test(getComputedStyle(main).overflowY) ? main : null;
}

// True once the search reaches its sticky position. Measured on scroll rather than with a sentinel: the flip
// must happen exactly when it sticks, or the condensed layout would move under the pointer.
function useIsStuck() {
  const form = useRef<HTMLFormElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const el = form.current;
    if (!el) return;
    const scroller = scrollParent(el);
    const target: HTMLElement | Window = scroller ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      // top of the scrollport the sticky offset is measured from (main's top padding included)
      const scrollTop = scroller ? scroller.getBoundingClientRect().top + parseFloat(getComputedStyle(scroller).paddingTop) : 0;
      setIsStuck(el.getBoundingClientRect().top - scrollTop <= parseFloat(getComputedStyle(el).top) + 0.5);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      target.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The condensed bar has another height: set its bottom margin to the difference (negative when the condensed bar
  // wraps onto more rows, on small screens), so the results do not jump (a jump would flip the state again).
  const flowSpace = useRef(0);
  const isStuckRef = useRef(isStuck);
  useLayoutEffect(() => {
    const el = form.current;
    if (!el) return;
    isStuckRef.current = isStuck;
    if (!isStuck) {
      el.style.marginBottom = "";
      flowSpace.current = el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom);
    } else {
      el.style.marginBottom = `${flowSpace.current - el.offsetHeight}px`;
    }
  }, [isStuck]);

  // Re-measure after a resize (window, rotation): the full bar may wrap differently.
  useEffect(() => {
    const el = form.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (!isStuckRef.current) flowSpace.current = el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { form, isStuck };
}

export default function CatalogueLayout(props: System) {
  const { getComponent, specSelectors, errSelectors } = props;
  const { config, setConfig } = useConfig();
  const [draft, setDraft] = useState(config.search || "");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const filters = useCatalogueFilters(props);
  const { form, isStuck } = useIsStuck();
  useEffect(() => {
    setDraft(config.search || "");
  }, [config.search]);

  const HeroBanner = getComponent("HeroBanner", true);
  const Operations = getComponent("operations", true);
  const Models = getComponent("Models", true);
  const Webhooks = getComponent("Webhooks", true);
  const SvgAssets = getComponent("SvgAssets");
  const VersionPragmaFilter = getComponent("VersionPragmaFilter");
  const Errors = getComponent("errors", true);
  const ServersContainer = getComponent("ServersContainer", true);
  const SchemesContainer = getComponent("SchemesContainer", true);
  // the standalone has no other place for the servers (OAS 3) or schemes (Swagger 2) select; the portal (v3) hides them
  const servers = config.showServers ? specSelectors.servers() : undefined;
  const hasServers = !!servers?.size;
  // server variables come with a table of inputs: keep them out of the pill bar, above it
  const serversInBar = hasServers && !servers.some((server: any) => server?.get("variables")?.size);
  const hasSchemes = !!config.showServers && !!specSelectors.schemes()?.size;
  const status = specSelectors.loadingStatus();
  const failed = status === "failed" || status === "failedConfig";
  const loading = !failed && (status === "loading" || !specSelectors.specStr());
  const resultCount = countOperations(specSelectors.taggedOperations());
  const shortQuery = draft.trim().length > 0 && draft.trim().length < 3;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!shortQuery) setConfig({ ...config, search: draft.trim() });
  };
  const clearSearch = () => {
    setDraft("");
    setConfig({ ...config, search: "" });
  };

  return (
    <div className="api-catalogue">
      <SvgAssets />
      <HeroBanner />
      {hasServers && !serversInBar && (
        <div className="catalogue-servers">
          <ServersContainer />
        </div>
      )}
      <form ref={form} role="search" className="catalogue-search" data-stuck={isStuck} onSubmit={submit}>
        <label className="catalogue-sr-only" htmlFor="catalogue-query">
          Search endpoints
        </label>
        <div className="catalogue-search-controls">
          {serversInBar && <ServersContainer />}
          {hasSchemes && <SchemesContainer />}
          <input
            id="catalogue-query"
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search by endpoint path, method or description"
            aria-describedby="catalogue-search-help"
          />
          <Button type="submit" disabled={shortQuery}>
            Search
          </Button>
          {isStuck && (
            <Button
              type="button"
              theme="outline"
              color="black"
              icon="PeopleSingle"
              onClick={() => setConfig({ ...config, showAuthorize: true })}
            >
              Authorize
            </Button>
          )}
          {(draft || config.search) && (
            <button type="button" className="catalogue-clear" onClick={clearSearch}>
              Clear search
            </button>
          )}
        </div>
        <p id="catalogue-search-help">Enter at least 3 characters.</p>
      </form>
      {failed ? (
        <div role="alert" className="catalogue-state">
          <h2>{status === "failedConfig" ? "Failed to load remote configuration." : "Failed to load API definition."}</h2>
          {status === "failedConfig" && <p>{errSelectors.lastError()?.get("message")}</p>}
          <Errors />
        </div>
      ) : loading ? (
        <div role="status" aria-label="Loading API endpoints">
          <OperationsLoading />
        </div>
      ) : (
        <VersionPragmaFilter isSwagger2={specSelectors.isSwagger2()} isOAS3={specSelectors.isOAS3()} alsoShow={<Errors />}>
          <Errors />
          <div className="catalogue-grid" id="swagger-ui-main-body-layout">
            {config.enableAdvancedFilter && (
              <aside className="catalogue-filters" aria-label="Catalogue filters">
                <CatalogueFilters state={filters} />
              </aside>
            )}
            <section className="catalogue-results" aria-label="API endpoints">
              <div className="catalogue-results-toolbar">
                {config.enableAdvancedFilter && (
                  <Button
                    type="button"
                    className="catalogue-mobile-filters"
                    theme="outline"
                    color="black"
                    icon="Filters"
                    onClick={() => setDrawerOpen(true)}
                  >
                    Filters{filters.activeCount ? ` (${filters.activeCount})` : ""}
                  </Button>
                )}
                <p role="status">
                  {resultCount} endpoint{resultCount === 1 ? "" : "s"}
                </p>
                <Button
                  type="button"
                  theme="outline"
                  color="black"
                  icon="PeopleSingle"
                  onClick={() => setConfig({ ...config, showAuthorize: true })}
                >
                  Authorize
                </Button>
              </div>
              {resultCount ? (
                <Operations />
              ) : (
                <div className="catalogue-state">
                  <h2>No endpoints found</h2>
                  <p>
                    {config.search
                      ? `No endpoints match “${config.search}” with the current filters.`
                      : "No endpoints match the current filters."}
                  </p>
                  <button type="button" className="catalogue-reset" onClick={filters.reset}>
                    Reset criteria
                  </button>
                  {config.search && (
                    <button type="button" className="catalogue-reset" onClick={clearSearch}>
                      Clear search
                    </button>
                  )}
                </div>
              )}
              {specSelectors.isOAS31() && (
                <div className="webhooks-container">
                  <Webhooks />
                </div>
              )}
              <Models />
            </section>
          </div>
        </VersionPragmaFilter>
      )}
      {config.enableAdvancedFilter && <CatalogueFilterDrawer state={filters} open={drawerOpen} onClose={() => setDrawerOpen(false)} />}
    </div>
  );
}
