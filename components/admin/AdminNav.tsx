"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/careers", label: "Careers" },
  { href: "/admin/navigation", label: "Navigation" },
  { href: "/admin/footer", label: "Footer + Social" },
  { href: "/admin/site", label: "Site + SEO" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="ad-nav" aria-label="CRM">
      {ITEMS.map((i, n) => {
        const on = i.exact ? path === i.href : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}>
            <span className="mono">{String(n + 1).padStart(2, "0")}</span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
