"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import TopBar from "@/components/TopBar";

// Shadcn UI Components
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Icons
import { 
  ArrowLeft, 
  Trash2, 
  Eye, 
  Loader2, 
  Inbox, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";

const PAGE_SIZE = 10;

export default function SubmissionsPage() {
  const { id } = useParams();

  const [form, setForm] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [sort, setSort] = useState("desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [formData, subsData] = await Promise.all([
        api.getForm(id),
        api.listSubmissions(id, `?page=${page}&limit=${PAGE_SIZE}&sort=${sort}`),
      ]);
      setForm(formData);
      setSubmissions(subsData.submissions);
      setPagination(subsData.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, page, sort]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(submissionId) {
    if (!confirm("Delete this response permanently?")) return;
    setBusyId(submissionId);
    try {
      await api.deleteSubmission(id, submissionId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 dark:bg-slate-900/20">
      <TopBar crumb={form ? `${form.name} / Responses` : "Responses"} />

      <main className="container max-w-5xl px-4 py-8 space-y-6">
        
        {/* Header Block Section */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Responses &middot; {pagination.total} total
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {form ? form.name : "Loading form metadata..."}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <Link href={`/admin/forms/${id}`}>
                <ArrowLeft className="h-4 w-4" />
                Back to builder
              </Link>
            </Button>

            <Select
              value={sort}
              onValueChange={(value) => {
                setPage(1);
                setSort(value);
              }}
            >
              <SelectTrigger className="w-[150px] h-9">
                <ArrowUpDown className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Sort sequence" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Latest first</SelectItem>
                <SelectItem value="asc">Oldest first</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Error Alert Display */}
        {error && (
          <div className="rounded-lg bg-destructive/15 p-4 text-sm font-medium text-destructive animate-in fade-in-50">
            {error}
          </div>
        )}

        {/* Core Submissions Engine Body */}
        {loading ? (
          /* Structured Table Skeleton Animation */
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="p-4 border-b space-y-2">
              <div className="h-5 w-1/4 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
            </div>
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 justify-between items-center py-2">
                  <div className="h-4 w-1/5 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
                  <div className="h-4 w-2/5 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
                  <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : submissions.length === 0 ? (
          /* Empty Box Visual Manifestation */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center bg-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Inbox className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No responses yet</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              Once respondents begin processing your query steps, incoming datasets will stream context here.
            </p>
          </div>
        ) : (
          /* Data-Table layout */
          <Card className="overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[200px] font-semibold text-muted-foreground">Submitted</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Captured Dataset Snippet</TableHead>
                  <TableHead className="w-[140px] text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((s) => (
                  <TableRow key={s.id} className="group transition-colors hover:bg-muted/30">
                    {/* Submission Time cell */}
                    <TableCell className="font-mono text-xs text-foreground/80 whitespace-nowrap align-top pt-4">
                      {new Date(s.submittedAt).toLocaleString()}
                    </TableCell>

                    {/* Answers Block Render cell */}
                    <TableCell className="space-y-1.5 align-top pt-4">
                      {form &&
                        form.fields.slice(0, 3).map((f) => (
                          <div key={f.id} className="text-sm leading-relaxed">
                            <span className="font-medium text-muted-foreground/90">{f.label}: </span>
                            <span className="text-foreground break-words">{formatValue(s.data[f.id])}</span>
                          </div>
                        ))}
                      
                      {form && form.fields.length > 3 && (
                        <div className="pt-0.5">
                          <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            +{form.fields.length - 3} more parameters collected
                          </span>
                        </div>
                      )}
                    </TableCell>

                    {/* Control Utilities cell */}
                    <TableCell className="align-top text-right pt-3">
                      <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="sm" className="h-8 px-2.5 gap-1" asChild>
                          <Link href={`/admin/forms/${id}/submissions/${s.id}`}>
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 text-muted-foreground hover:text-destructive focus:text-destructive gap-1"
                          disabled={busyId === s.id}
                          onClick={() => handleDelete(s.id)}
                        >
                          {busyId === s.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}

        {/* Dynamic Pagination Matrix */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="gap-1 h-8"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <span className="text-xs font-medium text-muted-foreground font-mono">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="gap-1 h-8"
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

function formatValue(value) {
  if (value === undefined || value === null || value === "") {
    return <span className="text-muted-foreground/40 italic font-normal text-xs">empty payload</span>;
  }
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}