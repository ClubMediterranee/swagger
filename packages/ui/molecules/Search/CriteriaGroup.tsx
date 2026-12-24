import classnames from "classnames";
import { forwardRef, type PropsWithChildren } from "react";

export const CriteriaGroup = forwardRef<HTMLDivElement, PropsWithChildren<{ className?: string }>>(function CriteriaGroup(
  { className, children },
  ref
) {
  return (
    <div
      className={classnames("group/criteria relative flex items-center justify-center rounded-pill bg-white text-b3", className)}
      ref={ref}
    >
      {children}
    </div>
  );
});
