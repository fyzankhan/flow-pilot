import type { LucideIcon } from "lucide-react";
import { Bell, CreditCard, Database, LayoutDashboard, ListChecks, Settings, Users, WalletCards, Zap } from "lucide-react";

export type NavigationItem = { label: string; href: string; icon: LucideIcon };

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Subscription Plans", href: "/admin/plans", icon: ListChecks },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
  { label: "Payments", href: "/admin/payments", icon: WalletCards },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Automation Logs", href: "/admin/automation-logs", icon: Zap },
  { label: "Test Data", href: "/admin/test-data", icon: Database },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];
