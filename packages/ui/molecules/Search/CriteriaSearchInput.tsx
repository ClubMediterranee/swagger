import { Icon } from "@clubmed/trident-icons";
import classnames from "classnames";
import { type ComponentPropsWithoutRef, forwardRef } from "react";

export interface CriteriaSearchInputProps extends Omit<ComponentPropsWithoutRef<"input">, "children" | "onChange" | "value"> {
  labels: { clear: string; search: string };
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

// Controlled version of the API portal's CriteriaSearchInput.
export const CriteriaSearchInput = forwardRef<HTMLInputElement, CriteriaSearchInputProps>(function CriteriaSearchInput(
  { className, labels, value, onChange, onClear, ...attrs },
  ref
) {
  return (
    <div
      className={classnames(
        "group flex items-center rounded-pill border-1 border-white bg-white leading-normal text-black transition-colors focus-within:border-black",
        className
      )}
    >
      <input
        {...attrs}
        aria-label={labels.search}
        className="rounded-pill h-48 pe-20 ps-32 peer flex-1 min-w-0 border-0 bg-white font-sans text-b3 font-semibold placeholder-shown:text-ellipsis placeholder-shown:font-normal outline-none"
        onChange={(event) => onChange(event.target.value)}
        ref={ref}
        type="search"
        value={value}
      />
      <button
        aria-label={labels.clear}
        className="hidden pe-20 group-focus-within:block peer-placeholder-shown:!hidden"
        onClick={() => {
          onChange("");
          onClear?.();
        }}
        title={labels.clear}
        type="button"
      >
        <Icon color="black" name="CrossDefault" width="24px" />
      </button>
    </div>
  );
});
