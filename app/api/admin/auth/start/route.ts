import { notFound, redirect } from "next/navigation";
import { adminEnabled, beginSignIn } from "@/lib/auth";

export async function GET() {
  if (!adminEnabled()) notFound();
  redirect((await beginSignIn()) ?? "/admin/login");
}
