import type { System } from "@clubmed/swagger-ui-plugins/interfaces/System";
import { useConfig } from "@clubmed/ui/contexts/config.context";
import React, { useEffect } from "react";

function useAuthorize(props: System) {
  const { config, setConfig } = useConfig();
  const { authSelectors, authActions } = props;

  const showPopup = !!authSelectors.shownDefinitions();

  useEffect(() => {
    if (config.showAuthorize) {
      const authorizableDefinitions = authSelectors.definitionsToAuthorize();
      authActions.showDefinitions(authorizableDefinitions);
    }
  }, [config.showAuthorize]);

  useEffect(() => {
    if (!showPopup) {
      setConfig({
        ...config,
        showAuthorize: false
      });
    }
  }, [showPopup]);

  return showPopup;
}

function useSearch(props: System) {
  const { config } = useConfig();

  useEffect(() => {
    // push current search to history
    const url = new URL(window.location.href);
    if (config.search) url.searchParams.set("search", config.search);
    else url.searchParams.delete("search");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);

    props.layoutActions.updateFilter(config.search);

    if (config.search) {
      const el = document.getElementById("swagger-ui-main-body-layout");

      if (el) {
        const main = el.closest("main");
        main?.scrollTo({
          behavior: "smooth",
          // land the results just below the sticky search bar
          top:
            main.scrollTop +
            el.getBoundingClientRect().top -
            main.getBoundingClientRect().top -
            ((main.querySelector(".catalogue-search") as HTMLElement | null)?.offsetHeight ?? 76) -
            24
        });
      }
    }
  }, [config.search]);
}

export default function CustomStandaloneLayout(props: System & { show: boolean }) {
  const { config, setConfig } = useConfig();
  const { getComponent, specSelectors } = props;
  const BaseLayout = getComponent("BaseLayout", true);
  const info = specSelectors.info();
  const version = info?.get("version") as string;
  const AuthorizationPopup = getComponent("authorizationPopup", true);
  const AdvancedFilterPanel = getComponent("AdvancedFilterPanel", true);

  useEffect(() => {
    setConfig({
      ...config,
      version
    });
  }, [version]);

  const showPopup = useAuthorize(props);
  useSearch(props);

  const onClickAdvancedFilter = () => {
    setConfig({
      ...config,
      showAdvancedFilters: false
    });
  };

  return (
    <>
      {config.enableAdvancedFilter ? (
        <AdvancedFilterPanel isVisible={!!config.showAdvancedFilters} onClose={onClickAdvancedFilter} />
      ) : null}
      {config.subView ? <config.subView {...props} /> : <BaseLayout />}
      {showPopup && <AuthorizationPopup />}
    </>
  );
}
