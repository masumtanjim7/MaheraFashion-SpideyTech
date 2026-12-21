import { fetchSiteSettingsSafe } from "@/services/settings.service";

export default async function AnnouncementBar() {
  const { announcement } = await fetchSiteSettingsSafe();
  if (!announcement) return null;
  return (
    <div className="bg-brand-700 py-1.5 text-center text-xs tracking-wide text-gold-300">
      {announcement}
    </div>
  );
}
