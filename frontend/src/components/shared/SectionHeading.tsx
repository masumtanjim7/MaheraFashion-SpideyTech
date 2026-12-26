import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface Props {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
}

export default function SectionHeading({ eyebrow, title, href, linkLabel = "View all" }: Props) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3 sm:mb-8 sm:gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-500 sm:text-xs sm:tracking-[0.25em]">{eyebrow}</p>}
        <h2 className="mt-0.5 font-serif text-2xl font-semibold text-brand-700 sm:mt-1 sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 sm:gap-1.5 sm:text-sm sm:font-medium"
        >
          {linkLabel}
          <ArrowRightIcon width={15} height={15} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
