import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function POST(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;

  return proxyToBackend({
    method: "POST",
    path: `/relationships/${userId}/follow`,
    req,
  });
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;

  return proxyToBackend({
    method: "DELETE",
    path: `/relationships/${userId}/follow`,
    req,
  });
}
