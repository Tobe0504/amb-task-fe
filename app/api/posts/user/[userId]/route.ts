import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function GET(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;

  return proxyToBackend({
    method: "GET",
    path: `/posts/user/${userId}`,
    req,
  });
}
