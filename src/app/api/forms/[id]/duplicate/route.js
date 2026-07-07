import { readForms, writeForms, generateId } from "@/lib/file";
import { success, failure } from "@/lib/response";

/**
 * PATCH /api/forms/:id/duplicate
 * Clones a form with a new id/timestamps and appends " (Copy)"
 * to its name, e.g. "Employee Form" -> "Employee Form (Copy)".
 */
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    if (!id) return failure("Form id is required", 400);

    const forms = await readForms();
    const original = forms.find((f) => f.id === id);

    if (!original) return failure("Form not found", 404);

    const now = new Date().toISOString();

    const duplicated = {
      ...original,
      id: generateId("form"),
      name: `${original.name} (Copy)`,
      status: "draft",
      createdAt: now,
      updatedAt: now,
      fields: original.fields.map((field) => ({ ...field })),
    };

    forms.push(duplicated);
    await writeForms(forms);

    return success(duplicated, "Form duplicated successfully", 201);
  } catch (error) {
    return failure(error.message || "Failed to duplicate form", 500);
  }
}
