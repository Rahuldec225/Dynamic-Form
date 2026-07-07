"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import TopBar from "@/components/TopBar";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";

export default function SubmissionDetailPage() {
	const { id, submissionId } = useParams();

	const [form, setForm] = useState(null);
	const [submission, setSubmission] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const load = useCallback(async () => {
		setLoading(true);
		setError("");
		try {
			const [formData, submissionData] = await Promise.all([
				api.getForm(id),
				api.getSubmission(id, submissionId),
			]);
			setForm(formData);
			setSubmission(submissionData);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, [id, submissionId]);

	useEffect(() => {
		load();
	}, [load]);

	if (loading) {
		return (
			<div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
				<TopBar />
				<div className="flex items-center justify-center py-24">
					<div className="flex items-center gap-2 text-sm text-muted-foreground">
						<Loader2 className="h-4 w-4 animate-spin" />
						Loading…
					</div>
				</div>
			</div>
		);
	}

	if (error || !submission || !form) {
		return (
			<div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
				<TopBar />
				<div className="container max-w-2xl px-4 py-12">
					<Alert variant="destructive">
						<AlertCircle className="h-4 w-4" />
						<AlertDescription className="text-sm font-medium">
							{error || "Submission not found."}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
			<TopBar crumb={`${form.name} / Response`} />

			<main className="container max-w-2xl px-4 py-12 space-y-6">
				<div className="flex items-start justify-between gap-4">
					<div className="space-y-1">
						<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							Submitted{" "}
							{new Date(submission.submittedAt).toLocaleString()}
						</p>
						<h1 className="text-2xl font-bold tracking-tight text-foreground">
							Response detail
						</h1>
					</div>
					<Button variant="ghost" size="sm" className="gap-1.5" asChild>
						<Link href={`/admin/forms/${id}/submissions`}>
							<ArrowLeft className="h-4 w-4" />
							Back to responses
						</Link>
					</Button>
				</div>

				<Card className="shadow-sm">
					<CardContent className="divide-y p-0">
						{form.fields.map((field) => (
							<div key={field.id} className="space-y-1.5 px-6 py-4">
								<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									{field.label}
								</p>
								<div className="text-sm text-foreground">
									{formatValue(submission.data[field.id], field)}
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			</main>
		</div>
	);
}

function formatValue(value, field) {
	const isEmpty =
		value === undefined ||
		value === null ||
		value === "" ||
		(Array.isArray(value) && value.length === 0);

	if (isEmpty) {
		return <span className="italic text-muted-foreground">No answer provided</span>;
	}

	if (Array.isArray(value)) {
		return (
			<div className="flex flex-wrap gap-1.5">
				{value.map((v) => (
					<Badge key={v} variant="secondary" className="font-normal">
						{v}
					</Badge>
				))}
			</div>
		);
	}

	if (typeof value === "boolean") {
		return (
			<Badge
				variant={value ? "default" : "outline"}
				className="font-normal"
			>
				{value ? "Yes" : "No"}
			</Badge>
		);
	}

	if (field?.type === "color") {
		return (
			<div className="flex items-center gap-2">
				<span
					className="h-4 w-4 rounded-full border"
					style={{ backgroundColor: value }}
				/>
				<span className="font-mono text-sm">{value}</span>
			</div>
		);
	}

	if (field?.type === "date") {
		return new Date(value).toLocaleDateString();
	}

	if (field?.type === "datetime") {
		return new Date(value).toLocaleString();
	}

	return String(value);
}