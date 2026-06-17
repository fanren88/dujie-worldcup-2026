"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

const nav = [
  ["/", "赛况"],
  ["/daily", "战报"],
  ["/assistant", "助手"],
  ["/teams", "球队"],
  ["/rankings", "排名"],
  ["/predictions", "预测"],
  ["/odds", "市场风向"],
];

const mobileNav: ReadonlyArray<readonly [string, string]> = [
  ["/", "赛况"],
  ["/daily", "战报"],
  ["/teams", "球队"],
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/" className="brand">
          <Image
            className="brand-emblem"
            src="/images/haizei-tournament-mark.png"
            alt=""
            width={36}
            height={41}
            priority
          />
          <span className="brand-copy">
            <span className="brand-name"><strong>DUJIE</strong> WORLD CUP</span>
            <span className="brand-kicker">2026 FIFA WORLD CUP</span>
          </span>
        </Link>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? "关闭" : "菜单"}
        </button>
        <nav
          id="site-navigation"
          className={`nav ${menuOpen ? "open" : ""}`}
          aria-label="主导航"
        >
          {nav.map(([href, label]) => (
            <Link
              href={href}
              key={href}
              className={pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : undefined}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        <span>DUJIE WORLD CUP / 2026</span>
        <span>数据来自百度体育与中国体育彩票，仅供个人学习研究，不构成投注建议。</span>
      </footer>
      <nav className="mobile-tabbar" aria-label="移动端快捷导航">
        {mobileNav.map(([href, label]) => {
          const active = href === "/"
            ? pathname === "/"
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={active ? "active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              <span className="mobile-tabbar-dot" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
