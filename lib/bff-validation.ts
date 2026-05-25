import { NextResponse } from "next/server";
import { ZodError } from "zod";

export const badRequestFromZod = (error: ZodError) => {
  return NextResponse.json(
    {
      success: false,
      error: {
        message: "Validation failed",
        issues: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    },
    { status: 400 },
  );
};
