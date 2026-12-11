"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function AutomationSettings() {
  const [state, setState] = useState<"idle" | "checking" | "healthy" | "error">("idle"); const [message, setMessage] = useState("");
  async function test() { setState("checking"); setMessage(""); try { const response = await fetch("/api/settings/automation-health"); const data = await response.json(); if (!response.ok) throw new Error(data.message ?? "Connection failed"); setState("healthy"); setMessage("Automation API is healthy."); toast.success("Automation connection is healthy"); } catch { setState("error"); setMessage("Connection unavailable. Check server configuration and API credentials."); toast.error("Automation connection failed"); } }
  return <Card><CardHeader><CardTitle>Automation integration</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Server-side integration with the local n8n instance. Secrets are never returned to the browser.</p><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-md border p-3"><div className="text-xs text-muted-foreground">n8n base URL</div><div className="mt-1 font-mono text-sm">http://localhost:5678</div></div><div className="rounded-md border p-3"><div className="text-xs text-muted-foreground">Automation API key</div><div className="mt-1 font-mono text-sm">Configured server-side</div></div></div><div className="flex items-center gap-3"><Button onClick={() => void test()} disabled={state === "checking"}>{state === "checking" ? "Testing..." : "Test connection"}</Button>{state === "healthy" && <Badge>Healthy</Badge>}{state === "error" && <Badge variant="outline">Unavailable</Badge>}</div>{message && <p className="text-sm text-muted-foreground">{message}</p>}</CardContent></Card>;
}
