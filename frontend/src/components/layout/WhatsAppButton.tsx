import { fetchSiteSettingsSafe } from "@/services/settings.service";

function formatWhatsAppNumber(raw?: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  // Auto-prepend Bangladesh country code 88 for local 11-digit 01XXXXXXXXX numbers
  if (digits.length === 11 && digits.startsWith("01")) return `88${digits}`;
  return digits;
}

export default async function WhatsAppButton() {
  const { contact } = await fetchSiteSettingsSafe();
  if (contact.whatsappEnabled === false) return null;

  const waNumber = formatWhatsAppNumber(contact.whatsapp || contact.phone);
  if (!waNumber) return null;

  const message =
    contact.whatsappMessage?.trim() ||
    "Hello Mahera Fashion! I would like to inquire about your collection.";
  const href = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Mahera Fashion on WhatsApp"
      title="Chat on WhatsApp"
      className="no-print group fixed bottom-[5.5rem] right-4 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-4px_rgba(37,211,102,0.55)] ring-4 ring-white/80 backdrop-blur-md transition duration-200 hover:scale-105 hover:bg-[#1ebe5d] active:scale-95 md:bottom-6 md:right-6 md:h-14 md:w-14"
    >
      {/* Subtle tooltip on desktop hover */}
      <span className="glass-nav pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100 md:block">
        Chat on WhatsApp
      </span>

      {/* Official clean WhatsApp SVG Logo */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
        className="h-7 w-7"
      >
        <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16.04 29C23.22 29 29.04 23.18 29.04 16S23.22 3 16.04 3Zm0 23.8c-2.01 0-3.98-.54-5.7-1.56l-.41-.24-3.96 1.04 1.06-3.86-.27-.42a10.74 10.74 0 0 1-1.65-5.76c0-5.96 4.85-10.8 10.93-10.8 2.9 0 5.62 1.13 7.67 3.17a10.77 10.77 0 0 1 3.18 7.63c0 5.96-4.88 10.8-10.85 10.8Zm5.95-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.28-.19.22-.38.24-.71.08-.33-.16-1.38-.51-2.63-1.62-.97-.87-1.63-1.94-1.82-2.27-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.73-1.77-1-2.42-.26-.63-.53-.54-.73-.55h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.12-1.14 2.72s1.17 3.16 1.33 3.38c.16.22 2.3 3.52 5.58 4.93.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.63-.38Z" />
      </svg>
    </a>
  );
}
