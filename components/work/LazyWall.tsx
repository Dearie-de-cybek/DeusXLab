"use client";
import dynamic from "next/dynamic";
import type { ProjectRecord } from "@/lib/schema";
import WhenNear from "../WhenNear";

const Wall = dynamic(() => import("./Wall"), { ssr: false });

/** The home page wall: its code and captures are fetched only when the reader gets close. */
export default function LazyWall({ projects }: { projects: ProjectRecord[] }) {
  return (
    <WhenNear className="wl-slot">
      <Wall projects={projects} />
    </WhenNear>
  );
}
