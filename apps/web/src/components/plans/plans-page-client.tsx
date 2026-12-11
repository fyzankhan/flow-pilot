"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { MoreHorizontal, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";

type Plan = { id: number; name: string; slug: string; description: string | null; price: string; currency: string; durationDays: number; features: string[]; isActive: boolean; createdAt: string; updatedAt: string; deletedAt: string | null };
type PlanForm = { name: string; slug: string; description: string; price: string; currency: string; durationDays: string; features: string[]; isActive: boolean };
const emptyForm: PlanForm = { name: "", slug: "", description: "", price: "0", currency: "USD", durationDays: "30", features: [], isActive: true };

function formatPrice(plan: Plan) { return new Intl.NumberFormat(undefined, { style: "currency", currency: plan.currency }).format(Number(plan.price)); }
function formatDuration(days: number) { return days % 365 === 0 ? `${days / 365} year${days === 365 ? "" : "s"}` : days % 30 === 0 ? `${days / 30} month${days === 30 ? "" : "s"}` : `${days} days`; }

export function PlansPageClient() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState("all");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [viewing, setViewing] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState<Plan | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [featureInput, setFeatureInput] = useState("");

  const loadPlans = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({ page: String(page), pageSize: "10", sortBy: "createdAt", sortOrder: "desc" });
    if (search) query.set("search", search);
    if (isActive !== "all") query.set("isActive", isActive);
    try {
      const response = await fetch(`/api/plans?${query}`);
      if (!response.ok) throw new Error("Unable to load plans");
      const data = await response.json();
      setPlans(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch { toast.error("Unable to load subscription plans"); } finally { setLoading(false); }
  }, [isActive, page, search]);

  useEffect(() => { void loadPlans(); }, [loadPlans]);
  const isEditing = Boolean(editing);
  const dialogTitle = isEditing ? "Edit subscription plan" : "Create subscription plan";
  const canSubmit = useMemo(() => form.name.trim() && form.slug.trim() && Number(form.price) >= 0 && Number(form.durationDays) > 0, [form]);

  function openCreate() { setEditing(null); setForm(emptyForm); setFormOpen(true); }
  function openEdit(plan: Plan) { setEditing(plan); setForm({ name: plan.name, slug: plan.slug, description: plan.description ?? "", price: plan.price, currency: plan.currency, durationDays: String(plan.durationDays), features: plan.features, isActive: plan.isActive }); setFormOpen(true); }
  function addFeature() { const value = featureInput.trim(); if (value && !form.features.includes(value)) setForm((current) => ({ ...current, features: [...current.features, value] })); setFeatureInput(""); }
  function removeFeature(feature: string) { setForm((current) => ({ ...current, features: current.features.filter((item) => item !== feature) })); }
  async function submitForm(event: FormEvent) { event.preventDefault(); if (!canSubmit) return; const method = editing ? "PATCH" : "POST"; const endpoint = editing ? `/api/plans/${editing.id}` : "/api/plans"; try { const response = await fetch(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, price: Number(form.price), durationDays: Number(form.durationDays), description: form.description || null }) }); const data = await response.json(); if (!response.ok) throw new Error(data.message); toast.success(editing ? "Plan updated" : "Plan created"); setFormOpen(false); await loadPlans(); } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to save plan"); } }
  async function deletePlan() { if (!deleting) return; try { const response = await fetch(`/api/plans/${deleting.id}`, { method: "DELETE" }); if (!response.ok) throw new Error("Unable to delete plan"); toast.success("Plan deleted"); setDeleting(null); await loadPlans(); } catch { toast.error("Unable to delete plan"); } }

  return <>
    <PageHeader title="Subscription Plans" description="Create and manage the plans available to your customers." action={<Button onClick={openCreate}><Plus className="h-4 w-4" />Create plan</Button>} />
    <Card><CardContent className="p-4">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search plans..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></div><select className="h-10 rounded-md border bg-background px-3 text-sm" value={isActive} onChange={(event) => { setIsActive(event.target.value); setPage(1); }}><option value="all">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select></div>
      <Table><TableHeader><TableRow><TableHead>Plan</TableHead><TableHead>Price</TableHead><TableHead>Duration</TableHead><TableHead>Status</TableHead><TableHead className="w-28">Actions</TableHead></TableRow></TableHeader><TableBody>{loading ? <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">Loading plans...</TableCell></TableRow> : plans.length === 0 ? <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No subscription plans found.</TableCell></TableRow> : plans.map((plan) => <TableRow key={plan.id}><TableCell><div className="font-medium">{plan.name}</div><div className="text-xs text-muted-foreground">{plan.slug}</div></TableCell><TableCell>{formatPrice(plan)}</TableCell><TableCell>{formatDuration(plan.durationDays)}</TableCell><TableCell><Badge variant={plan.isActive ? "default" : "secondary"}>{plan.isActive ? "Active" : "Inactive"}</Badge></TableCell><TableCell><div className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => setViewing(plan)}>View</Button><Button variant="ghost" size="icon" aria-label={`Actions for ${plan.name}`} onClick={() => openEdit(plan)}><MoreHorizontal className="h-4 w-4" /></Button></div></TableCell></TableRow>)}</TableBody></Table>
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground"><span>{total} plan{total === 1 ? "" : "s"}</span><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span>Page {totalPages ? page : 0} of {totalPages}</span><Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>
    </CardContent></Card>

    <Dialog open={formOpen} onOpenChange={setFormOpen}><DialogContent><DialogHeader><DialogTitle>{dialogTitle}</DialogTitle><DialogDescription>Plan details are validated before they are saved.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={submitForm}><div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1 text-sm font-medium">Name<Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label className="space-y-1 text-sm font-medium">Slug<Input value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} /></label><label className="space-y-1 text-sm font-medium">Price<Input type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label><label className="space-y-1 text-sm font-medium">Currency<Input maxLength={3} value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value.toUpperCase() })} /></label><label className="space-y-1 text-sm font-medium">Duration (days)<Input type="number" min="1" value={form.durationDays} onChange={(event) => setForm({ ...form, durationDays: event.target.value })} /></label><label className="space-y-1 text-sm font-medium">Status<select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={String(form.isActive)} onChange={(event) => setForm({ ...form, isActive: event.target.value === "true" })}><option value="true">Active</option><option value="false">Inactive</option></select></label></div><label className="block space-y-1 text-sm font-medium">Description<Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><div className="space-y-2"><span className="text-sm font-medium">Features</span><div className="flex gap-2"><Input placeholder="Add a feature" value={featureInput} onChange={(event) => setFeatureInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addFeature(); } }} /><Button type="button" variant="secondary" onClick={addFeature}>Add</Button></div><div className="flex flex-wrap gap-2">{form.features.map((feature) => <Badge key={feature} variant="outline">{feature}<button type="button" className="ml-1" onClick={() => removeFeature(feature)} aria-label={`Remove ${feature}`}><X className="h-3 w-3" /></button></Badge>)}</div></div><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" disabled={!canSubmit}>{isEditing ? "Save changes" : "Create plan"}</Button></div></form></DialogContent></Dialog>
    <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}><DialogContent><DialogHeader><DialogTitle>{viewing?.name}</DialogTitle><DialogDescription>{viewing?.description || "No description provided."}</DialogDescription></DialogHeader>{viewing && <div className="space-y-4 text-sm"><div className="grid grid-cols-2 gap-4"><div><span className="text-muted-foreground">Price</span><p className="font-medium">{formatPrice(viewing)}</p></div><div><span className="text-muted-foreground">Duration</span><p className="font-medium">{formatDuration(viewing.durationDays)}</p></div></div><div><span className="text-muted-foreground">Features</span><ul className="mt-2 list-disc pl-5">{viewing.features.length ? viewing.features.map((feature) => <li key={feature}>{feature}</li>) : <li>No features</li>}</ul></div><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => { setViewing(null); openEdit(viewing); }}>Edit</Button><Button variant="destructive" onClick={() => { setViewing(null); setDeleting(viewing); }}><Trash2 className="h-4 w-4" />Delete</Button></div></div>}</DialogContent></Dialog>
    <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}><DialogContent><DialogHeader><DialogTitle>Delete {deleting?.name}?</DialogTitle><DialogDescription>This will soft-delete the plan and remove it from normal listings.</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" onClick={deletePlan}>Delete plan</Button></div></DialogContent></Dialog>
  </>;
}
