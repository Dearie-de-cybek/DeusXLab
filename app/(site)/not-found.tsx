import type { Metadata } from "next";
import SetTheme from "@/components/SetTheme";
import { TLink } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="pg">
      <SetTheme theme="light" label="404" />
      <header className="pg-head">
        <p className="mono">404 / Not found</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>
              This route does <em>not exist.</em>
            </span>
          </span>
        </h1>
        <p className="pg-lead">The page may have moved or the address may be mistyped. Use the links below to get back to the studio.</p>
        <nav aria-label="Recovery links">
          <ol className="pg-index">
            <li>
              <TLink href="/">
                <span className="mono">01</span> Home
              </TLink>
            </li>
            <li>
              <TLink href="/work">
                <span className="mono">02</span> Selected work
              </TLink>
            </li>
            <li>
              <TLink href="/capabilities">
                <span className="mono">03</span> Capabilities
              </TLink>
            </li>
            <li>
              <TLink href="/contact">
                <span className="mono">04</span> Contact
              </TLink>
            </li>
          </ol>
        </nav>
      </header>
    </div>
  );
}
