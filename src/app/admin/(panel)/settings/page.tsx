import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readSettings } from "@/lib/server/settings";

async function Settings() {
  await requireAdmin("/admin/settings");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const settings = await readSettings().catch((error) => {
    console.error(error);
    return null;
  });
  if (!settings) return <DatabaseNotice problem="failed" />;
  return <SettingsForm settings={settings} />;
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-xl font-bold">Settings</h1>
      <Suspense fallback={<p>Loading settings…</p>}>
        <Settings />
      </Suspense>
      <p className="mt-8 rounded-xl bg-blush p-4 text-sm">
        To change your admin password, edit <b>ADMIN_PASSWORD</b> in your hosting settings (Vercel → Settings → Environment Variables), then redeploy.
      </p>
    </div>
  );
}
