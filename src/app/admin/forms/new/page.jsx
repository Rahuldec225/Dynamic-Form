"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import TopBar from "@/components/TopBar";
import { FIELD_TYPE_OPTIONS, OPTION_BASED_TYPES } from "@/lib/fieldTypes";
// Shadcn UI primitives
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

// Icons
import {
	Loader2,
	ArrowRight,
	AlertCircle,
	Plus,
	Trash2,
	GripVertical,
} from "lucide-react";

const EMPTY_DRAFT = {
	label: "",
	type: "text",
	optionsText: "",
	required: false,
};

export default function NewFormPage() {
	const router = useRouter();
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [fields, setFields] = useState([]);
	const [draft, setDraft] = useState(EMPTY_DRAFT);
	const [fieldError, setFieldError] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [addingField, setAddingField] = useState(false);

	const draftNeedsOptions = OPTION_BASED_TYPES.includes(draft.type);

	function handleAddField(e) {
		e.preventDefault();
		setFieldError("");

		if (!draft.label.trim()) {
			setFieldError("Give the question a label first.");
			return;
		}

		if (draftNeedsOptions) {
			const options = draft.optionsText
				.split(",")
				.map((o) => o.trim())
				.filter(Boolean);

			if (options.length < 2) {
				setFieldError("Add at least two comma separated options.");
				return;
			}
		}

		setAddingField(true);

		const newField = {
			id:
				typeof crypto !== "undefined" && crypto.randomUUID
					? crypto.randomUUID()
					: `field-${Date.now()}-${fields.length}`,
			label: draft.label.trim(),
			type: draft.type,
			required: draft.required,
			...(draftNeedsOptions && {
				options: draft.optionsText
					.split(",")
					.map((o) => o.trim())
					.filter(Boolean),
			}),
		};

		setFields((prev) => [...prev, newField]);
		setDraft(EMPTY_DRAFT);
		setAddingField(false);
	}

	function handleRemoveField(id) {
		setFields((prev) => prev.filter((f) => f.id !== id));
	}

	function fieldTypeLabel(type) {
		return FIELD_TYPE_OPTIONS.find((t) => t.value === type)?.label ?? type;
	}

	async function handleCreate(e) {
		e.preventDefault();
		setError("");

		if (!name.trim()) {
			setError("Give the form a name to continue.");
			return;
		}

		setSaving(true);
		try {
			const form = await api.createForm({
				name,
				description,
				fields: fields.map(({ label, type, required, options }) => ({
					label,
					type,
					required,
					...(options && { options }),
				})),
			});
			router.push(`/admin/forms/${form.id}`);
		} catch (err) {
			setError(err.message || "Something went wrong.");
			setSaving(false);
		}
	}

	return (
		<div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
			<TopBar crumb="New form" />

			<main className="container max-w-lg px-4 py-12 space-y-6">
				{/* Step Indicator & Header */}
				<div className="space-y-1">
					<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Step 1 of 2
					</p>
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						Name your form
					</h1>
				</div>

				<form onSubmit={handleCreate} className="space-y-6">
					{/* Creation Card */}
					<Card className="shadow-sm">
						<CardHeader className="space-y-1.5">
							<CardTitle className="text-lg">Form details</CardTitle>
							<CardDescription>
								Set up the baseline identity for your new form.
							</CardDescription>
						</CardHeader>

						<CardContent className="space-y-4">
							{/* Error Banner */}
							{error && (
								<Alert variant="destructive" className="py-3">
									<AlertCircle className="h-4 w-4" />
									<AlertDescription className="text-sm font-medium">
										{error}
									</AlertDescription>
								</Alert>
							)}

							{/* Title Input */}
							<div className="space-y-2">
								<Label htmlFor="name">Form name</Label>
								<Input
									id="name"
									placeholder="e.g. Employee Onboarding"
									value={name}
									onChange={(e) => setName(e.target.value)}
									autoFocus
									disabled={saving}
									className="h-10"
								/>
							</div>

							{/* Description Input */}
							<div className="space-y-2">
								<Label htmlFor="description">
									Description{" "}
									<span className="text-xs font-normal text-muted-foreground">
										(optional)
									</span>
								</Label>
								<Textarea
									id="description"
									placeholder="What is this form for?"
									value={description}
									onChange={(e) => setDescription(e.target.value)}
									disabled={saving}
									className="min-h-25 resize-none"
								/>
							</div>
						</CardContent>
					</Card>

					{/* Fields Card */}
					<Card className="shadow-sm">
						<CardHeader className="space-y-1.5">
							<CardTitle className="text-lg">Questions</CardTitle>
							<CardDescription>
								Add as many questions as your form needs. You can
								reorder and edit them later.
							</CardDescription>
						</CardHeader>

						<CardContent className="space-y-4">
							{/* Added fields list */}
							{fields.length > 0 && (
								<ul className="space-y-2">
									{fields.map((field, index) => (
										<li
											key={field.id}
											className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3"
										>
											<GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
											<div className="min-w-0 flex-1 space-y-1">
												<p className="truncate text-sm font-medium text-foreground">
													{index + 1}. {field.label}
												</p>
												<div className="flex flex-wrap items-center gap-1.5">
													<Badge
														variant="secondary"
														className="text-xs font-normal"
													>
														{fieldTypeLabel(field.type)}
													</Badge>
													{field.required && (
														<Badge
															variant="outline"
															className="text-xs font-normal"
														>
															Required
														</Badge>
													)}
													{field.options && (
														<span className="text-xs text-muted-foreground">
															{field.options.join(", ")}
														</span>
													)}
												</div>
											</div>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
												onClick={() => handleRemoveField(field.id)}
												disabled={saving}
											>
												<Trash2 className="h-4 w-4" />
												<span className="sr-only">
													Remove {field.label}
												</span>
											</Button>
										</li>
									))}
								</ul>
							)}

							{fields.length === 0 && (
								<p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
									No questions yet. Add your first one below.
								</p>
							)}

							{/* Add field row */}
							<div className="space-y-3 rounded-lg border bg-background p-4">
								{fieldError && (
									<Alert variant="destructive" className="py-2.5">
										<AlertCircle className="h-4 w-4" />
										<AlertDescription className="text-xs font-medium">
											{fieldError}
										</AlertDescription>
									</Alert>
								)}

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
									<div className="space-y-1.5 sm:col-span-2">
										<Label htmlFor="new-label" className="text-xs">
											Question label
										</Label>
										<Input
											id="new-label"
											placeholder="e.g. Work email address"
											value={draft.label}
											onChange={(e) =>
												setDraft({ ...draft, label: e.target.value })
											}
											disabled={saving}
										/>
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="new-type" className="text-xs">
											Answer type
										</Label>
										<Select
											value={draft.type}
											onValueChange={(val) =>
												setDraft({ ...draft, type: val })
											}
											disabled={saving}
										>
											<SelectTrigger id="new-type">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{FIELD_TYPE_OPTIONS.map((t) => (
													<SelectItem key={t.value} value={t.value}>
														{t.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>

								{draftNeedsOptions && (
									<div className="space-y-1.5 animate-in fade-in slide-in-from-top-1">
										<Label htmlFor="new-options" className="text-xs">
											Options (comma separated)
										</Label>
										<Input
											id="new-options"
											placeholder="Alpha, Beta, Gamma, Delta"
											value={draft.optionsText}
											onChange={(e) =>
												setDraft({
													...draft,
													optionsText: e.target.value,
												})
											}
											disabled={saving}
										/>
									</div>
								)}

								<div className="flex items-center justify-between border-t pt-3">
									<div className="flex items-center gap-2">
										<Switch
											id="new-required"
											checked={draft.required}
											onCheckedChange={(checked) =>
												setDraft({ ...draft, required: checked })
											}
											disabled={saving}
										/>
										<Label
											htmlFor="new-required"
											className="text-xs font-medium cursor-pointer"
										>
											Mark as required
										</Label>
									</div>

									<Button
										type="button"
										size="sm"
										className="gap-1"
										onClick={handleAddField}
										disabled={addingField || saving}
									>
										{addingField ? (
											<Loader2 className="h-3.5 w-3.5 animate-spin" />
										) : (
											<Plus className="h-3.5 w-3.5" />
										)}
										Add question
									</Button>
								</div>
							</div>
						</CardContent>

						<CardFooter className="flex items-center justify-between gap-3 border-t bg-muted/30 px-6 py-4">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={saving}
								asChild
							>
								<Link href="/admin">Cancel</Link>
							</Button>

							<Button
								type="submit"
								size="sm"
								disabled={saving}
								className="gap-1.5"
							>
								{saving ? (
									<>
										<Loader2 className="h-4 w-4 animate-spin" />
										Creating...
									</>
								) : (
									<>
										Create form
										<ArrowRight className="h-4 w-4" />
									</>
								)}
							</Button>
						</CardFooter>
					</Card>
				</form>
			</main>
		</div>
	);
}