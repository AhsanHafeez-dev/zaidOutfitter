import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { AdminShell } from "@/components/AdminShell";
import AdminSettingsClient from "./AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const settings = await getSettings();

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Settings"
      description="Configure NayaPay details, COD surcharge, and home city."
    >
      <AdminSettingsClient initialSettings={settings} />
    </AdminShell>
  );
}
