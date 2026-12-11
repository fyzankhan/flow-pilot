"use client";
import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
export function AdminShell({ children }: { children: React.ReactNode }) { const [collapsed, setCollapsed] = useState(false); return <div className="flex min-h-screen"><div className="hidden md:block"><Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} /></div><div className="flex min-w-0 flex-1 flex-col"><Header /><main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main></div></div>; }
