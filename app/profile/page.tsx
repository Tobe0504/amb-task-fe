"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { AvatarUploader } from "@/components/profile/avatar-uploader";
import { ProfileForm } from "@/components/profile/profile-form";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSession } from "@/lib/auth";
import { api } from "@/lib/api";
import type { RoleOption, User } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [session, rolesResponse] = await Promise.all([
          fetchSession(),
          api.get<{ roles: RoleOption[] }>("/api/meta/roles"),
        ]);

        setUser(session.user);
        setRoles(rolesResponse.roles);
      } catch {
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">Unable to load profile.</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Profile" description="Manage your account details and public card." />
      <div className="grid gap-4 lg:grid-cols-[320px,1fr]">
        <AvatarUploader user={user} onUpdated={setUser} />
        <ProfileForm user={user} roles={roles} onUpdated={setUser} />
      </div>
    </div>
  );
}
