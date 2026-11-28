"use client";

import { saveSettings } from "@/app/admin/actions";
import { NETWORKS, type ShopSettings } from "@/lib/settings";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const { state, pending, onSubmit } = useAdminForm(saveSettings);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="text-sm font-semibold">
        WhatsApp number for orders
        <input key={settings.whatsapp} type="tel" name="whatsapp" required defaultValue={`+${settings.whatsapp}`} className={`mt-1 ${field}`} />
        <span className="mt-1 block text-xs font-normal text-neutral-500">Every order and “Chat on WhatsApp” button goes to this number. Check it carefully.</span>
      </label>
      <label className="text-sm font-semibold">
        Phone number for calls
        <input key={settings.phone} type="tel" name="phone" defaultValue={settings.phone} className={`mt-1 ${field}`} />
      </label>
      <label className="text-sm font-semibold">
        Shop address
        <input key={settings.address} name="address" maxLength={300} defaultValue={settings.address} placeholder="Leave empty to hide it" className={`mt-1 ${field}`} />
      </label>
      <h2 className="mt-2 font-bold text-plum">Social pages</h2>
      {NETWORKS.map(({ key, name, host }) => (
        <label key={key} className="text-sm font-semibold">
          {name} link
          <input key={settings[key]} name={key} inputMode="url" autoCapitalize="none" defaultValue={settings[key]} placeholder={`https://www.${host}/yourname (empty hides it)`} className={`mt-1 ${field}`} />
        </label>
      ))}
      <Status state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
