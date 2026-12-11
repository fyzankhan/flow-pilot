"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
export function ThemeToggle() { const { theme, setTheme } = useTheme(); const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light"; const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor; return <Button variant="ghost" size="icon" aria-label={`Switch to ${next} theme`} onClick={() => setTheme(next)}><Icon className="h-4 w-4" /></Button>; }
