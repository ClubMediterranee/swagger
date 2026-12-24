import { CheckboxSelect } from "@clubmed/trident-ui/ui/forms/CheckboxSelect";
import { Select } from "@clubmed/trident-ui/ui/forms/Select";

export function SelectComponent({ allowedValues, allowEmptyValue, value, multiple, disabled, onChange }: any) {
  const values: string[] = (allowedValues?.toArray?.() ?? allowedValues ?? []).map(String);

  if (multiple) {
    return (
      <CheckboxSelect
        className="max-w-[340px]"
        disabled={disabled}
        required={!allowEmptyValue}
        options={values.map((v) => ({ value: v, label: v }))}
        value={[].concat(value?.toArray?.() ?? value ?? []).filter(Boolean)}
        onChange={(_, selected) => onChange?.(selected)}
      />
    );
  }

  return (
    <Select<string>
      className="max-w-[340px]"
      disabled={disabled}
      required={!allowEmptyValue}
      value={value ?? ""}
      onChange={(_, selected) => onChange?.(selected)}
    >
      {(allowEmptyValue || !value) && <option value="">{allowEmptyValue ? " - " : "Select a value"}</option>}
      {values.map((v) => (
        <option key={v} value={v}>
          {v}
        </option>
      ))}
    </Select>
  );
}
