"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import TopBar from "@/components/TopBar";
import StatusStamp from "@/components/StatusStamp";
import TypeTag from "@/components/TypeTag";
import { FIELD_TYPE_OPTIONS, OPTION_BASED_TYPES } from "@/lib/fieldTypes";

// Shadcn UI Components
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Icons
import { 
  ArrowUp, 
  ArrowDown, 
  Trash2, 
  Edit3, 
  Plus, 
  Save, 
  Eye, 
  Loader2, 
  Archive, 
  FileText, 
  History,
  FileCheck2
} from "lucide-react";

const EMPTY_DRAFT = {
  label: "",
  type: "text",
  placeholder: "",
  required: false,
  optionsText: "",
};

export default function FormBuilderPage() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Form meta editing
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [metaSaving, setMetaSaving] = useState(false);

  // Add-field form
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [addingField, setAddingField] = useState(false);

  // Edit-field state
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [editDraft, setEditDraft] = useState(EMPTY_DRAFT);
  const [fieldBusyId, setFieldBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getForm(id);
      setForm(data);
      setName(data.name);
      setDescription(data.description || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function flashNotice(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2500);
  }

  async function saveMeta() {
    setMetaSaving(true);
    setError("");
    try {
      const updated = await api.updateForm(id, { name, description });
      setForm(updated);
      flashNotice("Form baseline saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setMetaSaving(false);
    }
  }

  async function handleStatusChange(nextStatus) {
    setError("");
    try {
      const updated = await api.setFormStatus(id, nextStatus);
      setForm(updated);
      flashNotice(`Marked as ${nextStatus}`);
    } catch (err) {
      setError(err.message);
    }
  }

  function optionsArray(text) {
    return text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function handleAddField(e) {
    e.preventDefault();
    setError("");

    if (!draft.label.trim()) {
      setError("Field label is required.");
      return;
    }

    setAddingField(true);
    try {
      const payload = {
        label: draft.label.trim(),
        type: draft.type,
        placeholder: draft.placeholder,
        required: draft.required,
      };
      if (OPTION_BASED_TYPES.includes(draft.type)) {
        payload.options = optionsArray(draft.optionsText);
      }
      await api.addField(id, payload);
      setDraft(EMPTY_DRAFT);
      await load();
      flashNotice("Field successfully attached");
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingField(false);
    }
  }

  function startEditField(field) {
    setEditingFieldId(field.id);
    setEditDraft({
      label: field.label,
      type: field.type,
      placeholder: field.placeholder || "",
      required: Boolean(field.required),
      optionsText: (field.options || []).join(", "),
    });
  }

  async function handleSaveField(fieldId) {
    setError("");
    setFieldBusyId(fieldId);
    try {
      const payload = {
        label: editDraft.label.trim(),
        type: editDraft.type,
        placeholder: editDraft.placeholder,
        required: editDraft.required,
      };
      if (OPTION_BASED_TYPES.includes(editDraft.type)) {
        payload.options = optionsArray(editDraft.optionsText);
      }
      await api.updateField(id, fieldId, payload);
      setEditingFieldId(null);
      await load();
      flashNotice("Field layout updated");
    } catch (err) {
      setError(err.message);
    } finally {
      setFieldBusyId(null);
    }
  }

  async function handleDeleteField(fieldId) {
    if (!confirm("Delete this field?")) return;
    setFieldBusyId(fieldId);
    setError("");
    try {
      await api.deleteField(id, fieldId);
      await load();
      flashNotice("Field permanently removed");
    } catch (err) {
      setError(err.message);
    } finally {
      setFieldBusyId(null);
    }
  }

  async function moveField(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= form.fields.length) return;

    const ids = form.fields.map((f) => f.id);
    [ids[index], ids[newIndex]] = [ids[newIndex], ids[index]];

    setError("");
    try {
      const updated = await api.reorderFields(id, ids);
      setForm(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
        <TopBar crumb="Loading…" />
        <div className="container max-w-4xl py-32 flex flex-col items-center justify-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <p className="text-sm font-medium font-mono text-muted-foreground">Loading structural manifests...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/20">
        <TopBar />
        <div className="container max-w-md py-12">
          <div className="rounded-lg bg-destructive/15 p-4 text-sm font-medium text-destructive">
            {error || "Form entry metadata could not be fetched."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 dark:bg-slate-900/20">
      <TopBar crumb={form.name} />

      <main className="container max-w-4xl px-4 py-8 space-y-6">
        
        {/* Status Messages Banner Container */}
        {(error || notice) && (
          <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
            {error && (
              <div className="rounded-lg bg-destructive/15 p-3.5 text-sm font-medium text-destructive">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-lg bg-emerald-500/15 p-3.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {notice}
              </div>
            )}
          </div>
        )}

        {/* Dashboard Management Header */}
        <div className="flex flex-col gap-4 justify-between border-b pb-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <StatusStamp status={form.status} />
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
              <History className="h-3.5 w-3.5" />
              <span>
                {form.fields.length} field{form.fields.length === 1 ? "" : "s"} &middot; Updated{" "}
                {new Date(form.updatedAt).toLocaleTimeString()}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {form.status !== "published" && (
              <Button size="sm" className="gap-1" onClick={() => handleStatusChange("published")}>
                <FileCheck2 className="h-4 w-4" /> Publish
              </Button>
            )}
            {form.status === "published" && (
              <>
                <Button size="sm" variant="outline"  className="gap-1">
                  <a href={`/f/${form.id}`} target="_blank" rel="noreferrer">
                    <Eye className="h-4 w-4" /> View Live
                  </a>
                </Button>
                <Button size="sm" variant="secondary" className="gap-1" onClick={() => handleStatusChange("archived")}>
                  <Archive className="h-4 w-4" /> Archive
                </Button>
              </>
            )}
            {form.status === "archived" && (
              <Button size="sm" variant="outline" onClick={() => handleStatusChange("draft")}>
                Move to draft
              </Button>
            )}
            <Button size="sm" variant="outline"  className="gap-1 ">
              <Link href={`/admin/forms/${form.id}/submissions`} className="gap-1 flex items-center">
                <FileText className="h-4 w-4"/> Responses
              </Link>
            </Button>
          </div>
        </div>

        {/* Layout Grid Split (Left: Main adjustments / Right: Identity controls) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          
          {/* Main Workspace Fields Area */}
          <div className="space-y-6 md:col-span-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Fields &middot; Submission Sequence
              </p>
              
              <div className="space-y-3">
                {form.fields.map((field, index) => (
                  <Card key={field.id} className="relative overflow-hidden transition-all hover:shadow-sm">
                    {/* Visual incremental tracking bar */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-200 dark:bg-slate-800" />
                    
                    <CardContent className="p-5">
                      {editingFieldId === field.id ? (
                        <FieldEditForm
                          draft={editDraft}
                          setDraft={setEditDraft}
                          onCancel={() => setEditingFieldId(null)}
                          onSave={() => handleSaveField(field.id)}
                          busy={fieldBusyId === field.id}
                        />
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <TypeTag type={field.type} />
                              {field.required && (
                                <span className="text-[10px] uppercase tracking-wider font-semibold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                                  Required
                                </span>
                              )}
                            </div>
                            <h4 className="font-semibold text-sm text-foreground">{field.label}</h4>
                            {OPTION_BASED_TYPES.includes(field.type) && field.options?.length > 0 && (
                              <p className="text-xs text-muted-foreground max-w-md">
                                <span className="font-medium text-foreground/70">Options:</span> {field.options.join(", ")}
                              </p>
                            )}
                          </div>

                          {/* Control Node Interfaces */}
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === 0}
                              onClick={() => moveField(index, -1)}
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={index === form.fields.length - 1}
                              onClick={() => moveField(index, 1)}
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              onClick={() => startEditField(field)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive focus:text-destructive"
                              disabled={fieldBusyId === field.id}
                              onClick={() => handleDeleteField(field.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Quick Add Interface Field Tool */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground font-semibold">
                  Append New Input Form Node
                </CardTitle>
              </CardHeader>
              <form onSubmit={handleAddField}>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="new-label" className="text-xs">Question Label</Label>
                      <Input
                        id="new-label"
                        placeholder="e.g. Work email address"
                        value={draft.label}
                        onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="new-type" className="text-xs">Data Schema Type</Label>
                      <Select 
                        value={draft.type} 
                        onValueChange={(val) => setDraft({ ...draft, type: val })}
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

                  {OPTION_BASED_TYPES.includes(draft.type) && (
                    <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1">
                      <Label htmlFor="new-options" className="text-xs">Comma Separated Enumerated Options</Label>
                      <Input
                        id="new-options"
                        placeholder="Alpha, Beta, Gamma, Delta"
                        value={draft.optionsText}
                        onChange={(e) => setDraft({ ...draft, optionsText: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t pt-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        id="new-required"
                        checked={draft.required}
                        onCheckedChange={(checked) => setDraft({ ...draft, required: checked })}
                      />
                      <Label htmlFor="new-required" className="text-xs font-medium cursor-pointer">
                        Mark field as strict required
                      </Label>
                    </div>

                    <Button type="submit" size="sm" className="gap-1" disabled={addingField}>
                      {addingField ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                      Add Node
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          </div>

          {/* Form Baseline Metatag Info Editor Column (Right Sidebar) */}
          <div className="space-y-6">
            <Card className="sticky top-20 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Form Identity Settings</CardTitle>
                <CardDescription>Adjust name configurations and base public descriptions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="form-name" className="text-xs">Public Form Name</Label>
                  <Input
                    id="form-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-description" className="text-xs">Contextual Description</Label>
                  <Textarea
                    id="form-description"
                    className="min-h-25 resize-none"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 border-t px-6 py-3">
                <Button size="sm" className="w-full gap-1" disabled={metaSaving} onClick={saveMeta}>
                  {metaSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save baseline config
                </Button>
              </CardFooter>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
}

/* Internal Dynamic Node Inline Field Editing Form Component wrapper */
function FieldEditForm({ draft, setDraft, onCancel, onSave, busy }) {
  return (
    <div className="space-y-4 w-full animate-in fade-in-50 duration-200">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs">Label</Label>
          <Input
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Type</Label>
          <Select 
            value={draft.type} 
            onValueChange={(val) => setDraft({ ...draft, type: val })}
          >
            <SelectTrigger>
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

      <div className="space-y-1.5">
        <Label className="text-xs">Placeholder Help Text</Label>
        <Input
          value={draft.placeholder}
          onChange={(e) => setDraft({ ...draft, placeholder: e.target.value })}
        />
      </div>

      {OPTION_BASED_TYPES.includes(draft.type) && (
        <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1">
          <Label className="text-xs">Options (comma-separated)</Label>
          <Input
            value={draft.optionsText}
            onChange={(e) => setDraft({ ...draft, optionsText: e.target.value })}
          />
        </div>
      )}

      <Separator />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch
            id="edit-required"
            checked={draft.required}
            onCheckedChange={(checked) => setDraft({ ...draft, required: checked })}
          />
          <Label htmlFor="edit-required" className="text-xs cursor-pointer">Required constraint</Label>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button size="sm" onClick={onSave} disabled={busy} type="button" className="gap-1">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Apply changes
          </Button>
        </div>
      </div>
    </div>
  );
}