import { NextRequest, NextResponse } from "next/server";

import { proxyToBackend } from "@/lib/server-api";

const allowedTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]);

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const avatar = formData.get("avatar");

  if (!(avatar instanceof File)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Avatar file is required",
        },
      },
      { status: 400 },
    );
  }

  if (!allowedTypes.has(avatar.type)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Only JPEG, PNG, WebP, or GIF images are allowed",
        },
      },
      { status: 400 },
    );
  }

  if (avatar.size > 2 * 1024 * 1024) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Image is too large. Maximum size is 2MB.",
        },
      },
      { status: 400 },
    );
  }

  const forwardFormData = new FormData();
  forwardFormData.append("avatar", avatar);

  return proxyToBackend({
    method: "POST",
    path: "/users/me/avatar",
    req,
    body: forwardFormData,
    isFormData: true,
  });
}
