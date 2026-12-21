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
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">{eyebrow}</p>}
        <h2 className="mt-1 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          {linkLabel}
          <ArrowRightIcon width={16} height={16} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
