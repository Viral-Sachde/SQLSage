"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "./Logo";

const TICK = "AI AGENT FOR DATABASE AUDITS · ANY DATABASE · ANY DATA SERVICE · FINDS SLOW QUERIES · REWRITES THEM · TELLS YOU WHAT BREAKS AT SCALE · WRITES NOTHING · ";

export const PAGES: [string, string, string][] = [
  ["/features", "Features", "01"],
  ["/about", "About", "02"],
  ["/security", "Security", "03"],
  ["/contact", "Contact", "04"],
];

export default function SiteHeader({ demo }: { demo: string }) {
  const path = usePathname();
  return (
    <>
      <div className="ticker mono" aria-hidden>
        <span>{TICK}</span>
        <span>{TICK}</span>
      </div>
      <div className="topbar">
      <header className="nav">
        <Link href="/" aria-label="SQLsage home"><Wordmark /></Link>
        <nav aria-label="Primary">
          {PAGES.map(([href, label, n]) => (
            <Link key={href} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}>
              <i className="mono">{n}</i>
              {label}
            </Link>
          ))}
        </nav>
        <a className="btn btn-pink sm" href={demo}>Open the app</a>
      </header>
      <nav className="mnav mono" aria-label="Pages">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} className={path === href ? "on" : ""}>{label}</Link>
        ))}
      </nav>
      </div>
    </>
  );
}
