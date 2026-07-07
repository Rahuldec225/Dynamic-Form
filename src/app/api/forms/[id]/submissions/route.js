import { readForms, readSubmissions } from "@/lib/file";
import { success, failure } from "@/lib/response";

/**
 * GET /api/forms/:id/submissions
 * Supports:
 *   ?page=1&limit=10
 *   ?sort=asc|desc (default desc, i.e. latest first)
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return failure("Form id is required", 400);

    const forms = await readForms();
    const form = forms.find((f) => f.id === id);

    if (!form) return failure("Form not found", 404);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const sort = searchParams.get("sort") === "asc" ? "asc" : "desc";

    const submissions = await readSubmissions();
    const formSubmissions = submissions
      .filter((s) => s.formId === id)
      .sort((a, b) => {
        const diff = new Date(a.submittedAt) - new Date(b.submittedAt);
        return sort === "asc" ? diff : -diff;
      });

    const total = formSubmissions.length;
    const safePage = page > 0 ? page : 1;
    const safeLimit = limit > 0 ? limit : 10;
    const startIndex = (safePage - 1) * safeLimit;
    const paginated = formSubmissions.slice(startIndex, startIndex + safeLimit);

    return success(
      {
        submissions: paginated,
        pagination: {
          total,
          page: safePage,
          limit: safeLimit,
          totalPages: Math.max(Math.ceil(total / safeLimit), 1),
        },
      },
      "Submissions fetched successfully"
    );
  } catch (error) {
    return failure(error.message || "Failed to fetch submissions", 500);
  }
}
