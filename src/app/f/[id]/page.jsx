"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import FieldInput from "@/components/FieldInput";
import { useParams } from "next/navigation";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function PublicFormPage() {
	const { id } = useParams();

	const [form, setForm] = useState(null);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState("");

	const [values, setValues] = useState({});
	const [fieldErrors, setFieldErrors] = useState({});
	const [submitError, setSubmitError] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [submitted, setSubmitted] = useState(false);

	const load = useCallback(async () => {
		setLoading(true);
		setLoadError("");
		try {
			const data = await api.getForm(id);
			if (data.status !== "published") {
				setLoadError("This form is not currently accepting responses.");
				setForm(null);
			} else {
				setForm(data);
			}
		} catch (err) {
			setLoadError(err.message);
		} finally {
			setLoading(false);
		}
	}, [id]);

	useEffect(() => {
		load();
	}, [load]);

	function handleChange(fieldId, value) {
		setValues((prev) => ({ ...prev, [fieldId]: value }));
		setFieldErrors((prev) => ({ ...prev, [fieldId]: undefined }));
	}

	function validateClientSide() {
		const errors = {};
		for (const field of form.fields) {
			if (!field.required) continue;
			const value = values[field.id];
			const isEmpty =
				value === undefined ||
				value === null ||
				(typeof value === "string" && !value.trim()) ||
				(Array.isArray(value) && value.length === 0);
			if (isEmpty) errors[field.id] = "This field is required.";
		}
		return errors;
	}

	async function handleSubmit(e) {
		e.preventDefault();
		setSubmitError("");

		const errors = validateClientSide();
		if (Object.keys(errors).length > 0) {
			setFieldErrors(errors);
			return;
		}

		setSubmitting(true);
		try {
			await api.submitForm(id, values);
			setSubmitted(true);
		} catch (err) {
			setSubmitError(err.message);
		} finally {
			setSubmitting(false);
		}
	}

	// --- Loading state ---
	if (loading) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-slate-50/50 dark:bg-slate-900/20">
				<div className="flex items-center gap-2 text-sm text-muted-foreground">
					<Loader2 className="h-4 w-4 animate-spin" />
					Loading form…
				</div>
			</div>
		);
	}

	// --- Error state (not found / unpublished / fetch failure) ---
	if (loadError) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-slate-50/50 px-4 dark:bg-slate-900/20">
				<Alert variant="destructive" className="max-w-md">
					<AlertCircle className="h-4 w-4" />
					<AlertDescription className="text-sm font-medium">
						{loadError}
					</AlertDescription>
				</Alert>
			</div>
		);
	}

	// --- Confirmation state ---
	if (submitted) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-slate-50/50 px-4 dark:bg-slate-900/20">
				<Card className="w-full max-w-md shadow-sm">
					<CardContent className="flex flex-col items-center gap-3 py-10 text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/10">
							<CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
						</div>
						<h2 className="text-lg font-semibold tracking-tight text-foreground">
							Response recorded
						</h2>
						<p className="text-sm text-muted-foreground">
							Thanks — your answers for &ldquo;{form.name}&rdquo; have been
							submitted.
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	const answeredCount = form.fields.filter((f) => {
		const v = values[f.id];
		return v !== undefined && v !== null && v !== "";
	}).length;
	const progressPct = form.fields.length
		? Math.round((answeredCount / form.fields.length) * 100)
		: 0;

	return (
		<div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
			<div className="sticky top-0 z-10 bg-background/80 backdrop-blur">
				<Progress value={progressPct} className="h-1 rounded-none" />
			</div>

			<main className="container max-w-2xl px-4 py-12 space-y-6">
				<div className="space-y-1.5">
					<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Form
					</p>
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{form.name}
					</h1>
					{form.description && (
						<p className="text-sm text-muted-foreground">
							{form.description}
						</p>
					)}
				</div>

				{submitError && (
					<Alert variant="destructive" className="py-3">
						<AlertCircle className="h-4 w-4" />
						<AlertDescription className="text-sm font-medium">
							{submitError}
						</AlertDescription>
					</Alert>
				)}

				<Card className="shadow-sm">
					<CardHeader className="pb-0">
						<CardTitle className="sr-only">Questions</CardTitle>
						<CardDescription>
							{answeredCount} of {form.fields.length} answered
						</CardDescription>
					</CardHeader>
					<form onSubmit={handleSubmit}>
						<CardContent className="space-y-6 pt-4">
							{form.fields.map((field) => (
								<FieldInput
									key={field.id}
									field={field}
									value={values[field.id]}
									onChange={handleChange}
									error={fieldErrors[field.id]}
								/>
							))}

							<Button
								type="submit"
								disabled={submitting}
								className="w-full gap-1.5"
							>
								{submitting && <Loader2 className="h-4 w-4 animate-spin" />}
								{submitting ? "Submitting…" : "Submit"}
							</Button>
						</CardContent>
					</form>
				</Card>
			</main>
		</div>
	);
}