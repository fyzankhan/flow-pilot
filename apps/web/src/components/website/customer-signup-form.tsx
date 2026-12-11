"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialForm = { firstName: "", lastName: "", email: "" };

export function CustomerSignupForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/public/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Unable to submit request");
      toast.success("Access request received");
      router.push(`/access-request/${data.uuid}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to submit request");
    } finally { setBusy(false); }
  }

  return <Card className="border-primary/20 shadow-lg"><CardHeader><CardTitle>Request access</CardTitle><p className="text-sm text-muted-foreground">Submit your details for administrator review.</p></CardHeader><CardContent><form className="space-y-4" onSubmit={submit}><div className="grid gap-3 sm:grid-cols-2"><Input required placeholder="First name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} /><Input required placeholder="Last name" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} /></div><Input required type="email" placeholder="Work email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><Button className="group h-12 w-full rounded-xl bg-primary text-base font-semibold shadow-md transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg" type="submit" disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting request...</> : <>Request access<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>}</Button><p className="text-center text-xs text-muted-foreground">Your request will not send external messages.</p></form></CardContent></Card>;
}
