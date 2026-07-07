"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Renders the correct control for a given field definition, and reports
 * changes back via onChange(fieldId, value). This never hardcodes which
 * fields exist — it just interprets whatever the form's `fields` array says.
 */
export default function FieldInput({ field, value, onChange, error }) {
	const set = (v) => onChange(field.id, v);
	const inputClassName = cn(error && "border-destructive focus-visible:ring-destructive/40");

	let control;

	switch (field.type) {
		case "textarea":
			control = (
				<Textarea
					id={field.id}
					required={field.required}
					placeholder={field.placeholder || ""}
					value={value ?? ""}
					onChange={(e) => set(e.target.value)}
					className={cn("min-h-25 resize-none", inputClassName)}
				/>
			);
			break;

		case "checkbox":
			control = (
				<div className="flex items-center gap-2">
					<Checkbox
						id={field.id}
						checked={Boolean(value)}
						onCheckedChange={(checked) => set(checked === true)}
					/>
					<Label htmlFor={field.id} className="cursor-pointer font-normal">
						{field.placeholder || "Yes"}
					</Label>
				</div>
			);
			break;

		case "switch":
			control = (
				<div className="flex items-center gap-2">
					<Switch
						id={field.id}
						checked={Boolean(value)}
						onCheckedChange={(checked) => set(checked)}
					/>
					<Label htmlFor={field.id} className="cursor-pointer font-normal">
						{field.placeholder || "Yes"}
					</Label>
				</div>
			);
			break;

		case "radio":
			control = (
				<RadioGroup
					value={value ?? ""}
					onValueChange={(val) => set(val)}
					className="gap-2.5"
				>
					{(field.options || []).map((opt) => (
						<div key={opt} className="flex items-center gap-2">
							<RadioGroupItem value={opt} id={`${field.id}-${opt}`} />
							<Label
								htmlFor={`${field.id}-${opt}`}
								className="cursor-pointer font-normal"
							>
								{opt}
							</Label>
						</div>
					))}
				</RadioGroup>
			);
			break;

		case "select":
			control = (
				<Select value={value ?? undefined} onValueChange={(val) => set(val)}>
					<SelectTrigger id={field.id} className={cn("w-full", inputClassName)}>
						<SelectValue placeholder="Choose an option" />
					</SelectTrigger>
					<SelectContent>
						{(field.options || []).map((opt) => (
							<SelectItem key={opt} value={opt}>
								{opt}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			);
			break;

		case "multiselect": {
			const selected = Array.isArray(value) ? value : [];
			control = (
				<div className="space-y-2.5 rounded-md border p-3">
					{(field.options || []).map((opt) => (
						<div key={opt} className="flex items-center gap-2">
							<Checkbox
								id={`${field.id}-${opt}`}
								checked={selected.includes(opt)}
								onCheckedChange={(checked) => {
									if (checked) set([...selected, opt]);
									else set(selected.filter((o) => o !== opt));
								}}
							/>
							<Label
								htmlFor={`${field.id}-${opt}`}
								className="cursor-pointer font-normal"
							>
								{opt}
							</Label>
						</div>
					))}
				</div>
			);
			break;
		}

		case "file":
		case "image":
			control = (
				<label
					htmlFor={field.id}
					className={cn(
						"flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted/40",
						inputClassName,
					)}
				>
					<Upload className="h-4 w-4 shrink-0" />
					<span className="truncate">
						{value || `Choose ${field.type === "image" ? "an image" : "a file"}…`}
					</span>
					<input
						id={field.id}
						type="file"
						required={field.required}
						accept={field.type === "image" ? "image/*" : undefined}
						className="hidden"
						onChange={(e) => set(e.target.files?.[0]?.name || "")}
					/>
				</label>
			);
			break;

		case "color":
			control = (
				<div className="flex items-center gap-3">
					<input
						id={field.id}
						type="color"
						required={field.required}
						value={value || "#2f5d8a"}
						onChange={(e) => set(e.target.value)}
						className="h-10 w-14 cursor-pointer rounded-md border p-1"
					/>
					<span className="font-mono text-sm text-muted-foreground">
						{value || "#2f5d8a"}
					</span>
				</div>
			);
			break;

		case "range": {
			const min = field.validation?.min ?? 0;
			const max = field.validation?.max ?? 100;
			const current = value ?? min;
			control = (
				<div className="flex items-center gap-3">
					<Slider
						id={field.id}
						min={min}
						max={max}
						step={1}
						value={[current]}
						onValueChange={([v]) => set(v)}
						className="flex-1"
					/>
					<span className="w-10 shrink-0 text-right font-mono text-sm text-muted-foreground">
						{current}
					</span>
				</div>
			);
			break;
		}

		case "number":
			control = (
				<Input
					id={field.id}
					type="number"
					required={field.required}
					placeholder={field.placeholder || ""}
					min={field.validation?.min}
					max={field.validation?.max}
					value={value ?? ""}
					onChange={(e) => set(e.target.value)}
					className={inputClassName}
				/>
			);
			break;

		case "date":
		case "time":
		case "datetime": {
			const inputType = field.type === "datetime" ? "datetime-local" : field.type;
			control = (
				<Input
					id={field.id}
					type={inputType}
					required={field.required}
					value={value ?? ""}
					onChange={(e) => set(e.target.value)}
					className={inputClassName}
				/>
			);
			break;
		}

		default:
			// text, email, password, tel, url and any other simple type
			control = (
				<Input
					id={field.id}
					type={field.type}
					required={field.required}
					placeholder={field.placeholder || ""}
					value={value ?? ""}
					onChange={(e) => set(e.target.value)}
					className={inputClassName}
				/>
			);
	}

	return (
		<div className="space-y-2">
			<Label htmlFor={field.id} className="text-sm font-medium">
				{field.label}
				{field.required && <span className="ml-0.5 text-destructive">*</span>}
			</Label>
			{control}
			{error && (
				<p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
					<AlertCircle className="h-3.5 w-3.5" />
					{error}
				</p>
			)}
		</div>
	);
}