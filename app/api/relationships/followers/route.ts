import { NextRequest } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

export async function GET(req: NextRequest) {
  return proxyToBackend({
    method: "GET",
    path: "/relationships/followers",
    req,
  });
}
