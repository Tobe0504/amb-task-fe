import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function POST(req: NextRequest) {
  return proxyToBackend({
    method: "POST",
    path: "/auth/logout",
    req,
  });
}
