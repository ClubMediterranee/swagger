import type { System } from "@clubmed/swagger-ui-plugins/interfaces/System";

// The catalogue intro, filled from the spec (title, version, description): any API can use the standalone.
// The servers select sits in the search bar.
export function SpecHeroBanner(props: System) {
  const InfoContainer = props.getComponent("InfoContainer", true);

  return (
    <section className="catalogue-intro">
      <InfoContainer />
    </section>
  );
}
