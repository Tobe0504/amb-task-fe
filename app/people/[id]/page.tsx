"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { FollowToggle } from "@/components/people/follow-toggle";
import { PostFeed } from "@/components/posts/post-feed";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSession } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";
import type { Post, User } from "@/lib/types";
import { formatRoleKey } from "@/lib/role";

type PeopleUser = User & {
  isFollowing: boolean;
};

export default function PersonProfilePage() {
  const params = useParams<{ id: string }>();
  const rawId = params.id;
  const userId = Array.isArray(rawId) ? rawId[0] ?? "" : rawId ?? "";
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [person, setPerson] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [people, setPeople] = useState<PeopleUser[]>([]);

  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    const load = async () => {
      try {
        await fetchSession();

        const [personResponse, postsResponse, peopleResponse] = await Promise.all([
          api.get<{ user: User }>(`/api/users/${userId}`),
          api.get<{ posts: Post[] }>(`/api/posts/user/${userId}`),
          api.get<{ users: PeopleUser[] }>("/api/users"),
        ]);

        setPerson(personResponse.user);
        setPosts(postsResponse.posts);
        setPeople(peopleResponse.users);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          router.push("/login");
          return;
        }

        setPerson(null);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [userId, router]);

  const followState = useMemo(() => {
    return people.find((entry) => entry.id === userId)?.isFollowing ?? false;
  }, [people, userId]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!person) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">Unable to load this profile.</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="User profile" description="View profile details and recent updates." />
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="flex items-center gap-3">
            <Avatar src={person.avatarUrl} alt={person.name} className="h-14 w-14" />
            <div>
              <CardTitle className="text-lg">{person.name}</CardTitle>
              <CardDescription>{person.email}</CardDescription>
            </div>
          </div>
          <FollowToggle
            userId={person.id}
            isFollowing={followState}
            onChange={(next) => setPeople((prev) => prev.map((entry) => (entry.id === person.id ? { ...entry, isFollowing: next } : entry)))}
          />
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">Role: {person.role ? formatRoleKey(person.role) : "Not set"}</p>
          <p className="text-sm text-muted-foreground">Location: {person.location || "Not set"}</p>
          {person.bio ? <p className="text-sm text-foreground/90">{person.bio}</p> : null}
        </CardContent>
      </Card>
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Recent posts</h2>
        <PostFeed posts={posts} emptyMessage="This user has not posted anything yet." />
      </div>
    </div>
  );
}
