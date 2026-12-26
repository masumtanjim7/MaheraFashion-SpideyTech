import Image from "next/image";
import Link from "next/link";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Saree", href: "/products?category=saree" },
      { label: "Three Piece", href: "/products?category=three-piece" },
      { label: "Kurti", href: "/products?category=kurti" },
      { label: "Abaya", href: "/products?category=abaya" },
      { label: "Lehenga", href: "/products?category=lehenga" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Order Track", href: "/track-order" },
      { label: "Shipping Policy", href: "/shipping" },
      { label: "Return & Exchange", href: "/returns" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="glass-dark mt-14 border-x-0 border-b-0 text-brand-100 pb-28 sm:mt-16 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:py-14">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/brandlogo.jpg" alt="Mahera Fashion" width={48} height={48} className="rounded-full ring-2 ring-gold-300/40" />
            <span className="font-serif text-2xl font-semibold text-white">
              Mahera <span className="text-gold-300">Fashion</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200/90">
            Stay Stylish, Stay Confident. Our collection blends timeless Bangladeshi heritage with modern elegance.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:contents">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-serif text-lg font-semibold text-gold-300">{col.title}</h4>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-brand-200 transition hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-200/80">
        © 2026 Mahera Fashion. All rights reserved.
      </div>
    </footer>
  );
}
