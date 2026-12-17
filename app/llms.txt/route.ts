import { llmsResponse } from "@/lib/llms-route";

export const GET = (req: Request) => llmsResponse(req, false);
