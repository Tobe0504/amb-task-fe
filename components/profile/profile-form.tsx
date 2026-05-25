"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { RoleOption, User } from "@/lib/types";
import { profileSchema } from "@/lib/validations";

type ProfileFormProps = {
  user: User;
  roles: RoleOption[];
  onUpdated: (user: User) => void;
};

export function ProfileForm({ user, roles, onUpdated }: ProfileFormProps) {
  const [values, setValues] = useState({
    name: user.name,
    role: user.role,
    location: user.location,
    bio: user.bio,
  });
  const [isSaving, setIsSaving] = useState(false);

  const onChange = (key: keyof typeof values, value: string) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      name: values.name.trim(),
      role: values.role.trim(),
      location: values.location.trim(),
      bio: values.bio.trim(),
    };

    const parsed = profileSchema.safeParse(payload);

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Profile is invalid");
      return;
    }

    try {
      setIsSaving(true);
      const response = await api.patch<{ user: User }>("/api/users/me", parsed.data);
      onUpdated(response.user);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile details</CardTitle>
        <CardDescription>Keep your account card fresh and useful.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={values.name} onChange={(event) => onChange("name", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={values.role}
                onChange={(event) => onChange("role", event.target.value)}
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role.key} value={role.key}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={values.location}
                onChange={(event) => onChange("location", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user.email} disabled />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" value={values.bio} onChange={(event) => onChange("bio", event.target.value)} />
          </div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <ButtonLoader /> : null}
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
