"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";

type Counts = { plans: number; customers: number; subscriptions: number; payments: number };
type Target = keyof Counts;
const defaults: Counts = { plans: 3, customers: 100, subscriptions: 80, payments: 150 };
const labels: Record<Target, string> = { plans: "Subscription plans", customers: "Customers", subscriptions: "Subscriptions", payments: "Payments" };

export function TestDataPageClient() {
  const [counts, setCounts] = useState<Counts>({ plans: 0, customers: 0, subscriptions: 0, payments: 0 });
  const [quantities, setQuantities] = useState<Counts>(defaults);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Counts | null>(null);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => { const response = await fetch("/api/test-data/stats"); if (!response.ok) throw new Error("Unable to load database counts"); setCounts(await response.json()); }, []);
  useEffect(() => { loadStats().catch((e) => setError(e.message)); }, [loadStats]);

  async function generate(target: "all" | Target) {
    setBusy(true); setError(""); setResult(null); setProgress(target === "all" ? "Generating plans, customers, subscriptions and payments…" : `Generating ${labels[target].toLowerCase()}…`);
    try { const response = await fetch("/api/test-data/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target, quantities }) }); const body = await response.json(); if (!response.ok) throw new Error(body.message ?? "Generation failed"); setResult(body.generated); setCounts(body.stats); toast.success("Synthetic test data generated"); } catch (e) { setError(e instanceof Error ? e.message : "Generation failed"); toast.error("Test data generation failed"); } finally { setBusy(false); setProgress(""); }
  }

  return <div><PageHeader title="Test Data" description="Generate additive synthetic records for local development." action={<Badge variant="outline"><Database className="mr-1 h-3.5 w-3.5" /> Development only</Badge>} />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{(Object.keys(labels) as Target[]).map((key) => <Card key={key}><CardHeader><CardTitle>{labels[key]}</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{counts[key]}</p><p className="mt-1 text-xs text-muted-foreground">Current records</p></CardContent></Card>)}</div>
    <Card className="mt-6"><CardHeader><CardTitle>Generation quantities</CardTitle></CardHeader><CardContent><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{(Object.keys(labels) as Target[]).map((key) => <label key={key} className="text-sm font-medium">{labels[key]}<Input className="mt-2" type="number" min={0} max={key === "plans" ? 100 : 1000} value={quantities[key]} onChange={(e) => setQuantities((current) => ({ ...current, [key]: Math.max(0, Number(e.target.value)) }))} /></label>)}</div><div className="mt-6 flex flex-wrap gap-2"><Button onClick={() => generate("all")} disabled={busy}><Play className="mr-2 h-4 w-4" />Generate complete dataset</Button>{(Object.keys(labels) as Target[]).map((key) => <Button key={key} variant="outline" onClick={() => generate(key)} disabled={busy}>Generate {labels[key].toLowerCase()}</Button>)}</div>{busy && <p className="mt-4 flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />{progress}</p>}{result && <p className="mt-4 text-sm text-foreground">Generated: {Object.entries(result).map(([key, value]) => `${labels[key as Target]} ${value}`).join(" · ")}</p>}{error && <p className="mt-4 text-sm text-destructive">{error}</p>}</CardContent></Card>
  </div>;
}
