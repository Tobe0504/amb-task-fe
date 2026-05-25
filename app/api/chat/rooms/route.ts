import { NextRequest } from "next/server";
import { ZodError } from "zod";

import { badRequestFromZod } from "@/lib/bff-validation";
import { proxyToBackend } from "@/lib/server-api";
import { createRoomSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  return proxyToBackend({
    method: "GET",
    path: "/chat/rooms",
    req,
  });
}

export async function POST(req: NextRequest) {
  try {
    const payload = createRoomSchema.parse(await req.json());

    return proxyToBackend({
      method: "POST",
      path: "/chat/rooms",
      req,
      body: payload,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return badRequestFromZod(error);
    }

    throw error;
  }
}
