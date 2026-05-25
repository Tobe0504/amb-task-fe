import { NextRequest } from "next/server";
import { ZodError } from "zod";

import { badRequestFromZod } from "@/lib/bff-validation";
import { proxyToBackend } from "@/lib/server-api";
import { requestOtpSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const payload = requestOtpSchema.parse(await req.json());

    return proxyToBackend({
      method: "POST",
      path: "/auth/request-otp",
      req,
      body: {
        ...payload,
        mode: "register",
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return badRequestFromZod(error);
    }

    throw error;
  }
}
