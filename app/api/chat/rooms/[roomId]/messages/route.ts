import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function GET(req: NextRequest, context: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await context.params;

  return proxyToBackend({
    method: "GET",
    path: `/chat/rooms/${roomId}/messages`,
    req,
  });
}
