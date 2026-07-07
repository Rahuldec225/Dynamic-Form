import { readSubmissions, writeSubmissions } from "@/lib/file";
import { success, failure } from "@/lib/response";

/**
 * GET /api/forms/:id/submissions/:submissionId
 */
export async function GET(request, { params }) {
  try {
    const { id, submissionId } = await params;
    if (!id || !submissionId) {
      return failure("Form id and submission id are required", 400);
    }

    const submissions = await readSubmissions();
    const submission = submissions.find(
      (s) => s.id === submissionId && s.formId === id
    );

    if (!submission) return failure("Submission not found", 404);

    return success(submission, "Submission fetched successfully");
  } catch (error) {
    return failure(error.message || "Failed to fetch submission", 500);
  }
}

/**
 * DELETE /api/forms/:id/submissions/:submissionId
 */
export async function DELETE(request, { params }) {
  try {
    const { id, submissionId } = params;
    if (!id || !submissionId) {
      return failure("Form id and submission id are required", 400);
    }

    const submissions = await readSubmissions();
    const index = submissions.findIndex(
      (s) => s.id === submissionId && s.formId === id
    );

    if (index === -1) return failure("Submission not found", 404);

    const [deletedSubmission] = submissions.splice(index, 1);
    await writeSubmissions(submissions);

    return success(deletedSubmission, "Submission deleted successfully");
  } catch (error) {
    return failure(error.message || "Failed to delete submission", 500);
  }
}
