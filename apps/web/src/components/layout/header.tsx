"use client";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { navigationItems } from "@/config/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
export function Header() { const router = useRouter(); const pathname = usePathname(); const current = navigationItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)) ?? navigationItems[0]; async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); router.refresh(); } return <header className="flex h-16 items-center gap-3 border-b bg-background px-4 md:px-6"><Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></Button></SheetTrigger><SheetContent><Sidebar mobile /></SheetContent></Sheet><Separator orientation="vertical" className="hidden h-6 md:block" /><div className="flex items-center gap-2 text-sm"><span className="text-muted-foreground">Workspace</span><span className="text-muted-foreground">/</span><span className="font-medium">{current.label}</span></div><div className="ml-auto flex items-center gap-2"><ThemeToggle /><Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => void logout()}><LogOut className="h-4 w-4" /></Button></div></header>; }
