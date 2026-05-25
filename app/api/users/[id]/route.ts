import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  return proxyToBackend({
    method: "GET",
    path: `/users/${id}`,
    req,
  });
}
