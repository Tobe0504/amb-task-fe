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

export function RegisterForm() {
  const router = useRouter();
  const [step, setStep] = useState<"identity" | "otp">("identity");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = requestOtpSchema.safeParse({ email, name, mode: "register" });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await api.post<OtpRequestResponse>("/api/auth/request-otp", {
        email: parsed.data.email,
        name: parsed.data.name,
        mode: "register",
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

    const parsed = verifyOtpSchema.safeParse({ email, code, name });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid OTP code");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post("/api/auth/verify-otp", parsed.data);
      toast.success("Account created");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>
          {step === "identity"
            ? "Use your name and email. We will send a one-time code to verify your account."
            : `Enter the 6-digit code sent to ${email}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === "identity" ? (
          <form className="space-y-4" onSubmit={requestOtp}>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Jane Doe" />
            </div>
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
              Send verification code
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
              Verify and continue
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("identity")}>
              Edit details
            </Button>
          </form>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
