import type { Metadata } from "next";
import Archive from "@/components/work/Archive";
import SetTheme from "@/components/SetTheme";

export const metadata: Metadata = { title: "Work" };

export default function WorkPage() {
  return (
    <div className="archive-page">
      <SetTheme theme="light" label="Archive" />
      <header className="ar-head">
        <p className="mono">Archive</p>
        <h1>
          Software, products and systems <em>we have put into the world.</em>
        </h1>
      </header>
      <Archive />
    </div>
  );
}
