"use client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Search, 
  MoreVertical, 
  Eye, 
  FileText, 
  Edit2, 
  Copy, 
  Trash2, 
  FilePlus, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import TopBar from "@/components/TopBar";
import StatusStamp from "@/components/StatusStamp";

const STATUS_FILTERS = ["", "draft", "published", "archived"];
const PAGE_SIZE = 8;

export default function AdminDashboard() {
  const [forms, setForms] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      params.set("page", String(page));
      params.set("limit", String(PAGE_SIZE));

      const data = await api.listForms(`?${params.toString()}`);
      setForms(data.forms);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDuplicate(id) {
    setBusyId(id);
    try {
      await api.duplicateForm(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Delete "${name}"? This also deletes all of its submissions.`)) return;
    setBusyId(id);
    try {
      await api.deleteForm(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setBusyId(id);
    try {
      await api.setFormStatus(id, nextStatus);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
  <div className="min-h-screen bg-slate-50/50 pb-12 dark:bg-slate-900/20">
      <TopBar />

      <main className="container max-w-5xl px-4 py-8 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Forms &middot; {pagination.total} total
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">All forms</h1>
          </div>
        </div>

        {/* Filters Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name…"
              value={search}
              className="pl-9"
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          
          <Select
            value={status}
            onValueChange={(value) => {
              setPage(1);
              setStatus(value);
            }}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((s) => (
                <SelectItem key={s || "all"} value={s || "all"}>
                  {s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="rounded-lg bg-destructive/15 p-4 text-sm font-medium text-destructive">
            {error}
          </div>
        )}

        {/* Main Content Area */}
        {loading ? (
          /* Modernized Skeleton Loader */
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 w-full animate-pulse rounded-xl border bg-card" />
            ))}
          </div>
        ) : forms.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center bg-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <FilePlus className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-base font-semibold">Nothing here yet</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              No forms match these filters or you haven't built one yet.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/admin/forms/new">Create your first form</Link>
            </Button>
          </div>
        ) : (
          /* Forms List */
          <div className="flex flex-col gap-3">
            {forms.map((form) => (
              <div
                key={form.id}
                className="group flex flex-col justify-between gap-4 rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-slate-300 dark:hover:border-slate-700 sm:flex-row sm:items-center"
              >
                {/* Info (Left) */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusStamp status={form.status} />
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                      {form.fields.length} field{form.fields.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-base tracking-tight">
                    <Link
                      href={`/admin/forms/${form.id}`}
                      className="text-foreground hover:text-primary transition-colors"
                    >
                      {form.name}
                    </Link>
                  </h3>
                  
                  {form.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                      {form.description}
                    </p>
                  )}
                </div>

                {/* Actions (Right) */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {form.status === "published" && (
                    <Button asChild variant="outline" size="sm" className="h-8 gap-1">
                      <a href={`/f/${form.id}`} target="_blank" rel="noreferrer">
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">Live</span>
                      </a>
                    </Button>
                  )}
                  
                  <Button asChild variant="outline" size="sm" className="h-8 gap-1">
                    <Link href={`/admin/forms/${form.id}/submissions`}>
                      <FileText className="h-3.5 w-3.5" />
                      <span>Responses</span>
                    </Link>
                  </Button>

                  <Button asChild variant="outline" size="sm" className="h-8 gap-1">
                    <Link href={`/admin/forms/${form.id}`}>
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                  </Button>

                  {/* Dropdown for Secondary/Destructive Actions */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem 
                        disabled={busyId === form.id}
                        onSelect={() => handleDuplicate(form.id)}
                        className="gap-2 cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Duplicate
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator />
                      
                      {/* Sub-status selection items can be configured inside the dropdown if desired */}
                      <DropdownMenuItem
                        disabled={busyId === form.id}
                        onSelect={() => handleDelete(form.id, form.name)}
                        className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Section */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <span className="text-sm font-medium text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="gap-1"
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
