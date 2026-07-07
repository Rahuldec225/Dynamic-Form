import { readForms, readSubmissions, writeSubmissions, generateId } from "@/lib/file";
import { success, failure } from "@/lib/response";

/**
 * POST /api/forms/:id/submissions/submit
 * Body: { "data": { "<fieldId>": <value>, ... } }
 * Validates that every required field has a non-empty value,
 * then appends the submission to submissions.json.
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

    const { data } = body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return failure("Submission data object is required", 400);
    }

    const forms = await readForms();
    const form = forms.find((f) => f.id === id);

    if (!form) return failure("Form not found", 404);

    if (form.status !== "published") {
      return failure("This form is not currently accepting submissions", 400);
    }

    const missingLabels = [];
    for (const field of form.fields) {
      if (!field.required) continue;

      const value = data[field.id];
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === "string" && !value.trim()) ||
        (Array.isArray(value) && value.length === 0);

      if (isEmpty) missingLabels.push(field.label);
    }

    if (missingLabels.length > 0) {
      return failure(`Missing required fields: ${missingLabels.join(", ")}`, 400);
    }

    const submissions = await readSubmissions();

    const newSubmission = {
      id: generateId("submission"),
      formId: id,
      submittedAt: new Date().toISOString(),
      data,
    };

    submissions.push(newSubmission);
    await writeSubmissions(submissions);

    return success(newSubmission, "Form submitted successfully", 201);
  } catch (error) {
    return failure(error.message || "Failed to submit form", 500);
  }
}
