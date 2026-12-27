"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, FolderTree, ShoppingCart, Ticket, Settings, LogOut, ExternalLink } from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ adminEmail, title, description, action, children }: {
  adminEmail: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-[calc(100vh-120px)] bg-surface/40">
      <div className="bg-white border-b border-line">
        <div className="container-page py-3 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`min-h-10 px-3 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] border transition-colors ${
                    active ? "bg-ink text-white border-ink" : "border-transparent text-muted hover:text-ink hover:border-line"
                  }`}
                >
                  <Icon size={15} strokeWidth={1.75} />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3 text-[12px]">
            <span className="hidden md:inline text-muted">{adminEmail}</span>
            <Link href="/" className="min-h-9 px-3 border border-line inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] hover:border-ink">
              <ExternalLink size={13} />
              Store
            </Link>
            <button
              type="button"
              onClick={logout}
              className="min-h-9 px-3 border border-line inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] hover:border-ink"
            >
              <LogOut size={13} />
              Log out
            </button>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Admin</p>
            <h1 className="heading-hero mt-1">{title}</h1>
            {description && <p className="mt-2 text-[13px] text-muted">{description}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}
