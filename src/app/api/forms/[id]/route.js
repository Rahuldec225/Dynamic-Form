// import { NextResponse } from "next/server";
// import { readForms } from "@/app/lib/file";

// export async function GET(req, { params }) {
// 	const forms = await readForms();

// 	const form = forms.find((f) => f.id === params.id);

// 	if (!form) {
// 		return NextResponse.json(
// 			{
// 				success: false,
// 				message: "Form not found",
// 			},
// 			{ status: 404 },
// 		);
// 	}

// 	return NextResponse.json({
// 		success: true,
// 		data: form,
// 	});
// }


import { readForms, writeForms, readSubmissions, writeSubmissions } from "@/lib/file";
import { success, failure } from "@/lib/response";
import { FORM_STATUSES } from "@/lib/constants";

/**
 * GET /api/forms/:id
 * Returns a single form, 404 if it does not exist.
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    console.log("line 37",params)
    console.log("line 37 request",request)
    console.log(id)
    if (!id) return failure("Form id is required", 400);

    const forms = await readForms();
    const form = forms.find((f) => f.id === id);

    if (!form) return failure("Form not found", 404);

    return success(form, "Form fetched successfully");
  } catch (error) {
    return failure(error.message || "Failed to fetch form", 500);
  }
}

/**
 * PUT /api/forms/:id
 * Updates name / description / fields / status. Any omitted
 * property is left untouched. updatedAt is always refreshed.
 */
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return failure("Form id is required", 400);

    let body;
    try {
      body = await request.json();
    } catch {
      return failure("Invalid JSON body", 400);
    }

    const forms = await readForms();
    const index = forms.findIndex((f) => f.id === id);

    if (index === -1) return failure("Form not found", 404);

    const { name, description, fields, status } = body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return failure("Form name cannot be empty", 400);
      }
      forms[index].name = name.trim();
    }

    if (description !== undefined) {
      forms[index].description = description;
    }

    if (fields !== undefined) {
      if (!Array.isArray(fields) || fields.length === 0) {
        return failure("Fields array cannot be empty", 400);
      }
      const fieldIds = new Set();
      for (const field of fields) {
        if (!field.label || !field.type) {
          return failure("Each field must have a label and type", 400);
        }
        if (fieldIds.has(field.id)) {
          return failure(`Duplicate field id: ${field.id}`, 400);
        }
        fieldIds.add(field.id);
      }
      forms[index].fields = fields;
    }

    if (status !== undefined) {
      if (!FORM_STATUSES.includes(status)) {
        return failure(`Invalid status. Allowed: ${FORM_STATUSES.join(", ")}`, 400);
      }
      forms[index].status = status;
    }

    forms[index].updatedAt = new Date().toISOString();

    await writeForms(forms);

    return success(forms[index], "Form updated successfully");
  } catch (error) {
    return failure(error.message || "Failed to update form", 500);
  }
}


export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return failure("Form id is required", 400);

    const forms = await readForms();
    const index = forms.findIndex((f) => f.id === id);

    if (index === -1) return failure("Form not found", 404);

    const [deletedForm] = forms.splice(index, 1);
    await writeForms(forms);

    const submissions = await readSubmissions();
    const remainingSubmissions = submissions.filter((s) => s.formId !== id);
    await writeSubmissions(remainingSubmissions);

    return success(deletedForm, "Form and related submissions deleted successfully");
  } catch (error) {
    return failure(error.message || "Failed to delete form", 500);
  }
}
