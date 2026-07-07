import { readForms, writeForms } from "@/lib/file";
import { success, failure } from "@/lib/response";
import { FORM_STATUSES } from "@/lib/constants";

/**
 * PATCH /api/forms/:id/status
 * Body: { "status": "draft" | "published" | "archived" }
 */
export async function PATCH(request, { params }) {
  try {
    const { id } = await  params;
    if (!id) return failure("Form id is required", 400);

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid JSON body", 400);
    }

    const { status } = body;

    if (!status || !FORM_STATUSES.includes(status)) {
      return failure(`Invalid status. Allowed: ${FORM_STATUSES.join(", ")}`, 400);
    }

    const forms = await readForms();
    const index = forms.findIndex((f) => f.id === id);

    if (index === -1) return failure("Form not found", 404);

    forms[index].status = status;
    forms[index].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(forms[index], "Form status updated successfully");
  } catch (error) {
    return failure(error.message || "Failed to update form status", 500);
  }
}
