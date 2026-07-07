
export const FIELD_TYPE_OPTIONS = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "password", label: "Password" },
  { value: "number", label: "Number" },
  { value: "tel", label: "Phone" },
  { value: "url", label: "URL" },
  { value: "date", label: "Date" },
  { value: "datetime", label: "Date & time" },
  { value: "time", label: "Time" },
  { value: "checkbox", label: "Checkbox" },
  { value: "radio", label: "Radio (single choice)" },
  { value: "switch", label: "Switch" },
  { value: "select", label: "Select (single choice)" },
  { value: "multiselect", label: "Multi-select" },
  { value: "file", label: "File upload" },
  { value: "image", label: "Image upload" },
  { value: "color", label: "Color" },
  { value: "range", label: "Range" },
];

// Types where the "options" list (choices) is relevant.
export const OPTION_BASED_TYPES = ["radio", "select", "multiselect"];

export function fieldTypeLabel(type) {
  return FIELD_TYPE_OPTIONS.find((t) => t.value === type)?.label || type;
}
