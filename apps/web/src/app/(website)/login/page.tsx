"use client";
import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
function LoginForm() {
  const router = useRouter(); const params = useSearchParams();
  const [email, setEmail] = useState("admin@flowpilot.local"); const [password, setPassword] = useState("ChangeMe!2026");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); setError(""); try { const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) }); const data = await response.json(); if (!response.ok) throw new Error(data.message); router.replace(params.get("next") || "/admin"); router.refresh(); } catch (error) { setError(error instanceof Error ? error.message : "Unable to sign in"); } finally { setBusy(false); } }
  return <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-16"><Card className="w-full max-w-md"><CardHeader className="text-center"><Link href="/" className="mx-auto mb-4 flex items-center gap-2 font-semibold"><Workflow className="h-5 w-5 text-primary" />FlowPilot</Link><CardTitle>Sign in to the admin panel</CardTitle><p className="text-sm text-muted-foreground">Local development credentials are prefilled.</p></CardHeader><CardContent><form className="space-y-4" onSubmit={submit}><label className="block text-sm font-medium">Email<Input className="mt-1" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label className="block text-sm font-medium">Password<Input className="mt-1" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <p className="text-sm text-destructive">{error}</p>}<Button className="w-full" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</Button></form></CardContent></Card></main>;
}

export default function LoginPage() { return <Suspense fallback={<main className="min-h-[calc(100vh-4rem)]" />}><LoginForm /></Suspense>; }
