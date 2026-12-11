import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
export function EmptyState({ icon: Icon = Inbox, title, description }: { icon?: LucideIcon; title: string; description: string }) { return <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-8 text-center"><Icon className="mb-3 h-8 w-8 text-muted-foreground" /><h2 className="font-medium">{title}</h2><p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p></div>; }
