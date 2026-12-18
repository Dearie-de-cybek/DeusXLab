import { notFound, redirect } from "next/navigation";
import { adminEnabled, finishSignIn } from "@/lib/auth";

export async function GET(req: Request) {
  if (!adminEnabled()) notFound();
  const q = new URL(req.url).searchParams;
  const ok = await finishSignIn(q.get("code"), q.get("state"));
  redirect(ok ? "/admin" : "/admin/login?error=denied");
}
