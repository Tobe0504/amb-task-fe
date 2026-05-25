import { NextRequest } from "next/server";
import { ZodError } from "zod";

import { badRequestFromZod } from "@/lib/bff-validation";
import { proxyToBackend } from "@/lib/server-api";
import { profileSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest) {
  try {
    const payload = profileSchema.parse(await req.json());

    return proxyToBackend({
      method: "PATCH",
      path: "/users/me",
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
