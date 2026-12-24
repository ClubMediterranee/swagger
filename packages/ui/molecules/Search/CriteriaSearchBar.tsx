import classnames from "classnames";
import { type ComponentPropsWithoutRef, forwardRef } from "react";

// Same Criteria search bar as the API portal (digital-api-website ui/molecules/Search).
export const CriteriaSearchBar = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(function CriteriaSearchBar(
  { children, className, ...attrs },
  ref
) {
  return (
    <div
      {...attrs}
      className={classnames("rounded-pill border border-white bg-white p-20", className)}
      data-name="CriteriaSearchBar"
      ref={ref}
    >
      {children}
    </div>
  );
});
