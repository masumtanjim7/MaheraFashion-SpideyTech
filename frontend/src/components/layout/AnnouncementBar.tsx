import { fetchSiteSettingsSafe } from "@/services/settings.service";

export default async function AnnouncementBar() {
  const { announcement } = await fetchSiteSettingsSafe();
  if (!announcement) return null;
  return (
    <div className="bg-brand-700 px-3 py-1.5 text-center text-[11px] leading-snug tracking-wide text-gold-300 sm:text-xs">
      {announcement}
    </div>
  );
}
