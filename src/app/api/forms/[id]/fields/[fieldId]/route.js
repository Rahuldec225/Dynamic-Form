import { readForms, writeForms } from "@/lib/file";
import { success, failure } from "@/lib/response";
import { FIELD_TYPES } from "@/lib/constants";

const ALLOWED_FIELD_PROPS = [
  "label",
  "type",
  "placeholder",
  "required",
  "options",
  "validation",
  "defaultValue",
];

/**
 * PUT /api/forms/:id/fields/:fieldId
 * Updates any subset of the allowed field properties.
 */
export async function PUT(request, { params }) {
  try {
    const { id, fieldId } = await params;
    if (!id || !fieldId) return failure("Form id and field id are required", 400);

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid JSON body", 400);
    }

    const forms = await readForms();
    const formIndex = forms.findIndex((f) => f.id === id);

    if (formIndex === -1) return failure("Form not found", 404);

    const fieldIndex = forms[formIndex].fields.findIndex((f) => f.id === fieldId);

    if (fieldIndex === -1) return failure("Field not found", 404);

    if (body.type !== undefined && !FIELD_TYPES.includes(body.type)) {
      return failure(`Invalid field type. Allowed: ${FIELD_TYPES.join(", ")}`, 400);
    }

    if (body.label !== undefined && (!body.label || !String(body.label).trim())) {
      return failure("Field label cannot be empty", 400);
    }

    const updatedField = { ...forms[formIndex].fields[fieldIndex] };

    for (const prop of ALLOWED_FIELD_PROPS) {
      if (body[prop] !== undefined) {
        updatedField[prop] = body[prop];
      }
    }

    forms[formIndex].fields[fieldIndex] = updatedField;
    forms[formIndex].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(updatedField, "Field updated successfully");
  } catch (error) {
    return failure(error.message || "Failed to update field", 500);
  }
}

/**
 * DELETE /api/forms/:id/fields/:fieldId
 * Removes the field and returns the updated form.
 */
export async function DELETE(request, { params }) {
  try {
    const { id, fieldId } = await params;
    if (!id || !fieldId) return failure("Form id and field id are required", 400);

    const forms = await readForms();
    const formIndex = forms.findIndex((f) => f.id === id);

    if (formIndex === -1) return failure("Form not found", 404);

    const fieldIndex = forms[formIndex].fields.findIndex((f) => f.id === fieldId);

    if (fieldIndex === -1) return failure("Field not found", 404);

    forms[formIndex].fields.splice(fieldIndex, 1);
    forms[formIndex].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(forms[formIndex], "Field deleted successfully");
  } catch (error) {
    return failure(error.message || "Failed to delete field", 500);
  }
}
