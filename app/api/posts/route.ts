import { NextRequest } from "next/server";
import { ZodError } from "zod";

import { badRequestFromZod } from "@/lib/bff-validation";
import { proxyToBackend } from "@/lib/server-api";
import { createPostSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const payload = createPostSchema.parse(await req.json());

    return proxyToBackend({
      method: "POST",
      path: "/posts",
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
