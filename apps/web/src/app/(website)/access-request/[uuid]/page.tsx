import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Workflow } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";

export const runtime = "nodejs";

export default async function AccessRequestPage({ params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  const customer = await (await getDataSource()).getRepository(Customer).findOne({ where: { uuid } });
  if (!customer) notFound();

  return <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl items-center px-6 py-16"><Card className="w-full border-primary/20 shadow-lg"><CardHeader className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-6 w-6" /></div><CardTitle className="mt-3">Your access request has been submitted</CardTitle><p className="text-sm text-muted-foreground">An administrator will review your request before access is enabled.</p></CardHeader><CardContent className="space-y-5"><div className="rounded-lg border bg-muted/30 p-4"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Request details</p><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{customer.firstName} {customer.lastName}</dd></div><div><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{customer.email}</dd></div><div><dt className="text-muted-foreground">Status</dt><dd className="font-medium">Pending review</dd></div><div><dt className="text-muted-foreground">Request ID</dt><dd className="break-all font-mono text-xs">{customer.uuid}</dd></div></dl></div><div className="flex flex-wrap justify-center gap-3"><Button asChild><Link href="/">Return to website</Link></Button><Button asChild variant="outline"><Link href="/contact">Submit another request</Link></Button></div><p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><Workflow className="h-3.5 w-3.5" />Your request is securely recorded in FlowPilot.</p></CardContent></Card></main>;
}
