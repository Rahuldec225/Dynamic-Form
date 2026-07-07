// import { NextResponse } from "next/server";
// import { readForms, writeForms } from "@/app/lib/file";

// export async function POST(req) {
// 	try {
// 		const body = await req.json();

// 		const forms = await readForms();

// 		const form = {
// 			id: Date.now().toString(),
// 			name: body.name,
// 			description: body.description,
// 			fields: body.fields,
// 		};

// 		forms.push(form);

// 		await writeForms(forms);

// 		return NextResponse.json({
// 			success: true,
// 			data: form,
// 		});
// 	} catch (err) {
// 		return NextResponse.json(
// 			{
// 				success: false,
// 				message: err.message,
// 			},
// 			{ status: 500 },
// 		);
// 	}
// }

// export async function GET() {
// 	const forms = await readForms();

// 	return NextResponse.json({
// 		success: true,
// 		data: forms,
// 	});
// }

import { readForms, writeForms, generateId } from "@/lib/file";
import { success, failure } from "@/lib/response";
import { FORM_STATUSES } from "@/lib/constants";

/**
 * POST /api/forms
 * Creates a new form in "draft" status.
 */
export async function POST(request) {
	try {
		let body;
		try {
			body = await request.json();
		} catch {
			return failure("Invalid JSON body", 400);
		}

		const { name, description = "", fields } = body;

		if (!name || typeof name !== "string" || !name.trim()) {
			return failure("Form name is required", 400);
		}

		if (!Array.isArray(fields) || fields.length === 0) {
			return failure("Fields array is required and cannot be empty", 400);
		}

		const fieldIds = new Set();
		for (const field of fields) {
			if (!field.label || !field.type) {
				return failure("Each field must have a label and type", 400);
			}
			const fieldId = field.id || generateId("field");
			if (fieldIds.has(fieldId)) {
				return failure(`Duplicate field id: ${fieldId}`, 400);
			}
			fieldIds.add(fieldId);
			field.id = fieldId;
		}

		const forms = await readForms();
		const now = new Date().toISOString();

		const newForm = {
			id: generateId("form"),
			name: name.trim(),
			description,
			status: "draft",
			fields,
			createdAt: now,
			updatedAt: now,
		};

		forms.push(newForm);
		await writeForms(forms);

		return success(newForm, "Form created successfully", 201);
	} catch (error) {
		return failure(error.message || "Failed to create form", 500);
	}
}

/**
 * GET /api/forms
 * Lists forms. Supports:
 *   ?search=<name substring>
 *   ?status=draft|published|archived
 *   ?page=1&limit=10
 */
export async function GET(request) {
	try {
		const { searchParams } = new URL(request.url);
		const search = searchParams.get("search") || "";
		const status = searchParams.get("status") || "";
		const page = parseInt(searchParams.get("page") || "1", 10);
		const limit = parseInt(searchParams.get("limit") || "10", 10);

		if (status && !FORM_STATUSES.includes(status)) {
			return failure(
				`Invalid status filter. Allowed: ${FORM_STATUSES.join(", ")}`,
				400,
			);
		}

		let forms = await readForms();

		if (search) {
			const term = search.toLowerCase();
			forms = forms.filter((form) => form.name.toLowerCase().includes(term));
		}

		if (status) {
			forms = forms.filter((form) => form.status === status);
		}

		const total = forms.length;
		const safePage = page > 0 ? page : 1;
		const safeLimit = limit > 0 ? limit : 10;
		const startIndex = (safePage - 1) * safeLimit;
		const paginatedForms = forms.slice(startIndex, startIndex + safeLimit);

		return success(
			{
				forms: paginatedForms,
				pagination: {
					total,
					page: safePage,
					limit: safeLimit,
					totalPages: Math.max(Math.ceil(total / safeLimit), 1),
				},
			},
			"Forms fetched successfully",
		);
	} catch (error) {
		return failure(error.message || "Failed to fetch forms", 500);
	}
}
