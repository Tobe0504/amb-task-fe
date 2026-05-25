"use client";

import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import type { ConnectionEntry } from "@/lib/types";

const ConnectionList = ({
  users,
  emptyTitle,
  emptyMessage,
}: {
  users: ConnectionEntry[];
  emptyTitle: string;
  emptyMessage: string;
}) => {
  if (users.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyMessage} />;
  }

  return (
    <Card className="overflow-hidden px-4">
      {users.map((entry, index) => (
        <Fragment key={`${entry.user.id}-${entry.followedAt}`}>
          <div className="flex items-center gap-3 py-4">
            <Avatar src={entry.user.avatarUrl} alt={entry.user.name} className="h-10 w-10" />
            <div>
              <p className="text-sm font-medium leading-none">{entry.user.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{entry.user.email}</p>
            </div>
          </div>
          {index < users.length - 1 ? <Separator /> : null}
        </Fragment>
      ))}
    </Card>
  );
};

export default function ConnectionsPage() {
  const router = useRouter();
  const [followers, setFollowers] = useState<ConnectionEntry[]>([]);
  const [following, setFollowing] = useState<ConnectionEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [followersResponse, followingResponse] = await Promise.all([
          api.get<{ users: ConnectionEntry[] }>("/api/relationships/followers"),
          api.get<{ users: ConnectionEntry[] }>("/api/relationships/following"),
        ]);

        setFollowers(followersResponse.users);
        setFollowing(followingResponse.users);
      } catch {
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router]);

  return (
    <div className="space-y-5">
      <PageHeader title="Connections" description="See who follows you and who you follow." />
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <Tabs defaultValue="followers" className="w-full">
          <TabsList>
            <TabsTrigger value="followers">Followers ({followers.length})</TabsTrigger>
            <TabsTrigger value="following">Following ({following.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="followers">
            <ConnectionList
              users={followers}
              emptyTitle="No followers yet"
              emptyMessage="When people follow you, they will appear here."
            />
          </TabsContent>
          <TabsContent value="following">
            <ConnectionList
              users={following}
              emptyTitle="Not following anyone"
              emptyMessage="Browse people and follow users to build your circle."
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
