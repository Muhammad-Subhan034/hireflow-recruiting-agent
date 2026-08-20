"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/pipeline", label: "Pipeline" },
  { href: "/bias", label: "Bias audit" },
  { href: "/evals", label: "Evals" },
  { href: "/monitoring", label: "Monitoring" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-index/97">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-display text-lg tracking-tight text-ink transition-colors duration-200 hover:text-stamp"
        >
          Hireflow
        </Link>
        <nav className="flex items-center gap-1 font-mono text-[13px] uppercase tracking-wide">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-3 py-1.5 transition-colors ${
                  active ? "bg-ink text-index" : "text-ink-soft hover:bg-manila/40"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
