"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Plus } from "@phosphor-icons/react";

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand-lockup" aria-label="Decision Receipt home">
          <span className="brand-mark" aria-hidden="true">
            <span>DR</span>
            <span>01</span>
          </span>
          <span className="brand-copy">
            <strong>Decision</strong>
            <span>Receipt</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="primary-nav">
          <Link className={pathname === "/" ? "active" : ""} href="/#receipts">
            <span className="nav-index">01</span>
            Receipts
          </Link>
          <Link
            className={pathname === "/insights" ? "active" : ""}
            href="/insights"
          >
            <span className="nav-index">02</span>
            Insights
          </Link>
        </nav>

        <div className="header-action">
          <Link href="/new" className="new-receipt-button">
            <Plus size={15} weight="bold" />
            <span>New receipt</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </header>
  );
}
