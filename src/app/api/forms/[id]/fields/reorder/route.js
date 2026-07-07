import { readForms, writeForms } from "@/lib/file";
import { success, failure } from "@/lib/response";

/**
 * PATCH /api/forms/:id/fields/reorder
 * Body: { "fieldIds": ["field_a", "field_b", "field_c"] }
 * The provided array must contain exactly the same field ids
 * the form already has (order defines the new order).
 */
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return failure("Form id is required", 400);

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid JSON body", 400);
    }

    const { fieldIds } = body;

    if (!Array.isArray(fieldIds) || fieldIds.length === 0) {
      return failure("fieldIds array is required", 400);
    }

    const forms = await readForms();
    const index = forms.findIndex((f) => f.id === id);

    if (index === -1) return failure("Form not found", 404);

    const currentFields = forms[index].fields;
    const currentFieldIds = currentFields.map((f) => f.id);

    const sameLength = fieldIds.length === currentFieldIds.length;
    const sameMembers = fieldIds.every((fid) => currentFieldIds.includes(fid));

    if (!sameLength || !sameMembers) {
      return failure("fieldIds must match the form's existing field ids exactly", 400);
    }

    const fieldMap = new Map(currentFields.map((f) => [f.id, f]));
    forms[index].fields = fieldIds.map((fid) => fieldMap.get(fid));
    forms[index].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(forms[index], "Fields reordered successfully");
  } catch (error) {
    return failure(error.message || "Failed to reorder fields", 500);
  }
}
