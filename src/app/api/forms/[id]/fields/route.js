import { readForms, writeForms, generateId } from "@/lib/file";
import { success, failure } from "@/lib/response";
import { FIELD_TYPES } from "@/lib/constants";

/**
 * POST /api/forms/:id/fields
 * Appends a new field to the form's fields array.
 */
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return failure("Form id is required", 400);

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid JSON body", 400);
    }

    const {
      label,
      type,
      placeholder = "",
      required = false,
      options = [],
      validation = {},
      defaultValue = null,
    } = body;

    if (!label || typeof label !== "string" || !label.trim()) {
      return failure("Field label is required", 400);
    }

    if (!type || !FIELD_TYPES.includes(type)) {
      return failure(`Invalid field type. Allowed: ${FIELD_TYPES.join(", ")}`, 400);
    }

    const forms = await readForms();
    const index = forms.findIndex((f) => f.id === id);

    if (index === -1) return failure("Form not found", 404);

    const newField = {
      id: generateId("field"),
      label: label.trim(),
      type,
      placeholder,
      required: Boolean(required),
      options,
      validation,
      defaultValue,
    };

    forms[index].fields.push(newField);
    forms[index].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(newField, "Field added successfully", 201);
  } catch (error) {
    return failure(error.message || "Failed to add field", 500);
  }
}
