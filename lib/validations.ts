import { z } from "zod";

export const requestOtpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  name: z.string().min(2, "Name must be at least 2 characters").max(80).optional(),
  mode: z.enum(["login", "register"]).optional(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  name: z.string().min(2, "Name must be at least 2 characters").max(80).optional(),
});

export const profileSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(80).optional(),
    bio: z.string().max(280, "Bio must be under 280 characters").optional(),
    role: z.string().max(80, "Role must be under 80 characters").optional(),
    location: z.string().max(80, "Location must be under 80 characters").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Please change at least one field",
  });

export const createPostSchema = z.object({
  content: z.string().min(1, "Write something first").max(600, "Keep it within 600 characters"),
});

export const createRoomSchema = z.object({
  name: z.string().max(80).optional(),
  memberIds: z.array(z.string().min(1)).min(1, "Select at least one person"),
});

export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type CreateRoomInput = z.infer<typeof createRoomSchema>;
