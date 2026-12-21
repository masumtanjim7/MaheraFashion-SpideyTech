"use client";

import Link from "next/link";
import { UserIcon } from "@/components/ui/Icons";
import { useAuth } from "@/store/auth";

export default function AccountLink() {
  const { user } = useAuth();
  const href = user ? "/account" : "/login";

  return (
    <Link
      href={href}
      aria-label={user ? "My Account" : "Sign In"}
      className="relative hidden h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/70 md:inline-flex"
      title={user ? user.name : "Sign In"}
    >
      <UserIcon width={21} height={21} />
      {user && (
        <span className="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
      )}
    </Link>
  );
}
