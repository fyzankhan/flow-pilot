import type { Metadata } from "next";
import { Providers } from "@/app/providers";
import "./globals.css";
export const metadata: Metadata = { title: "FlowPilot", description: "FlowPilot business operations and automation workspace" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" suppressHydrationWarning><body><Providers>{children}</Providers></body></html>; }
