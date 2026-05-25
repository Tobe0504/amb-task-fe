"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { PeopleList } from "@/components/people/people-list";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type PeopleUser = User & {
  isFollowing: boolean;
};

export default function PeoplePage() {
  const router = useRouter();
  const [users, setUsers] = useState<PeopleUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<{ users: PeopleUser[] }>("/api/users");
        setUsers(response.users);
      } catch {
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router]);

  const onUpdate = (userId: string, isFollowing: boolean) => {
    setUsers((prev) => prev.map((user) => (user.id === userId ? { ...user, isFollowing } : user)));
  };

  return (
    <div className="space-y-5">
      <PageHeader title="People" description="Discover everyone in Circle and build your network." />
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <PeopleList users={users} onUpdate={onUpdate} />
      )}
    </div>
  );
}
