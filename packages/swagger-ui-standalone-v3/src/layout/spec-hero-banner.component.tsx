import type { System } from "@clubmed/swagger-ui-plugins/interfaces/System";

// The catalogue intro, filled from the spec (title, version, description, servers): any API can use the standalone.
export function SpecHeroBanner(props: System) {
  const { specSelectors, getComponent } = props;
  const InfoContainer = getComponent("InfoContainer", true);
  const ServersContainer = getComponent("ServersContainer", true);
  const SchemesContainer = getComponent("SchemesContainer", true);
  const servers = specSelectors.servers();
  const schemes = specSelectors.schemes();

  return (
    <section className="catalogue-intro">
      <InfoContainer />
      {servers?.size ? <ServersContainer /> : null}
      {schemes?.size ? <SchemesContainer /> : null}
    </section>
  );
}
