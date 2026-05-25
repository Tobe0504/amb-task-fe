"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { requestOtpSchema, verifyOtpSchema } from "@/lib/validations";

type OtpRequestResponse = {
  message: string;
  expiresAt: string;
  channel: "smtp" | "console";
  devOtp?: string;
};

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = requestOtpSchema.safeParse({ email, mode: "login" });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await api.post<OtpRequestResponse>("/api/auth/request-otp", {
        email: parsed.data.email,
        mode: "login",
      });

      setStep("otp");
      setDevOtp(data.devOtp ?? null);
      toast.success("OTP sent. Check your inbox.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = verifyOtpSchema.safeParse({ email, code });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid OTP code");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post("/api/auth/verify-otp", parsed.data);
      toast.success("Welcome back");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>
          {step === "email"
            ? "Enter your email to receive a one-time login code."
            : `Enter the 6-digit code sent to ${email}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === "email" ? (
          <form className="space-y-4" onSubmit={requestOtp}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <ButtonLoader /> : null}
              Send code
            </Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={verifyOtp}>
            <div className="space-y-2">
              <Label htmlFor="otp">Code</Label>
              <Input
                id="otp"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                placeholder="123456"
              />
              {devOtp ? <p className="text-xs text-muted-foreground">Dev code: {devOtp}</p> : null}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <ButtonLoader /> : null}
              Verify and login
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("email")}>
              Use another email
            </Button>
          </form>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/register" className="font-medium text-foreground hover:underline">
            Create account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
