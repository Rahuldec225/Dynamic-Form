/**
 * Thin fetch wrapper around the /api/forms backend.
 * Every backend route responds with { success, message, data } or
 * { success: false, message }. This wrapper unwraps that envelope
 * and throws a normal Error (with the backend's message) on failure,
 * so calling code can just try/catch.
 */
async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error("The server returned an unexpected response.");
  }

  if (!json.success) {
    throw new Error(json.message || "Something went wrong.");
  }

  return json.data;
}

export const api = {
  // Forms
  listForms: (query = "") => request(`/api/forms${query}`),
  getForm: (id) => request(`/api/forms/${id}`),
  createForm: (payload) =>
    request(`/api/forms`, { method: "POST", body: JSON.stringify(payload) }),
  updateForm: (id, payload) =>
    request(`/api/forms/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteForm: (id) => request(`/api/forms/${id}`, { method: "DELETE" }),
  setFormStatus: (id, status) =>
    request(`/api/forms/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  duplicateForm: (id) =>
    request(`/api/forms/${id}/duplicate`, { method: "PATCH" }),

  // Fields
  addField: (formId, payload) =>
    request(`/api/forms/${formId}/fields`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateField: (formId, fieldId, payload) =>
    request(`/api/forms/${formId}/fields/${fieldId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteField: (formId, fieldId) =>
    request(`/api/forms/${formId}/fields/${fieldId}`, { method: "DELETE" }),
  reorderFields: (formId, fieldIds) =>
    request(`/api/forms/${formId}/fields/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ fieldIds }),
    }),

  // Submissions
  submitForm: (formId, data) =>
    request(`/api/forms/${formId}/submissions/submit`, {
      method: "POST",
      body: JSON.stringify({ data }),
    }),
  listSubmissions: (formId, query = "") =>
    request(`/api/forms/${formId}/submissions${query}`),
  getSubmission: (formId, submissionId) =>
    request(`/api/forms/${formId}/submissions/${submissionId}`),
  deleteSubmission: (formId, submissionId) =>
    request(`/api/forms/${formId}/submissions/${submissionId}`, {
      method: "DELETE",
    }),
};
