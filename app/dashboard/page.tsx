"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { PostComposer } from "@/components/posts/post-composer";
import { PostFeed } from "@/components/posts/post-feed";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSession } from "@/lib/auth";
import { api } from "@/lib/api";
import { formatRoleKey } from "@/lib/role";
import type { Post, SessionData } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [feed, setFeed] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sessionData, feedData] = await Promise.all([
          fetchSession(),
          api.get<{ posts: Post[] }>("/api/posts/feed"),
        ]);

        setSession(sessionData);
        setFeed(feedData.posts);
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
        <Skeleton className="h-20 w-full" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Dashboard" description="A quick snapshot of your circle." />
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 space-y-0">
          <Avatar src={session.user.avatarUrl} alt={session.user.name} className="h-12 w-12" />
          <div>
            <CardTitle className="text-lg">Welcome, {session.user.name}</CardTitle>
            <CardDescription>{formatRoleKey(session.user.role) || "No role added yet"}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <p className="text-sm text-muted-foreground">{session.user.bio || "Add a short bio in your profile."}</p>
        </CardContent>
      </Card>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Followers" value={session.stats.followers} />
        <StatCard label="Following" value={session.stats.following} />
        <StatCard label="People available" value={session.stats.peopleAvailable} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick links</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/people">Browse people</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/connections">View connections</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/messages">Open messages</Link>
          </Button>
        </CardContent>
      </Card>
      <PostComposer onCreated={(post) => setFeed((prev) => [post, ...prev])} />
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Your feed</h2>
        <PostFeed posts={feed} emptyMessage="Follow people to populate your dashboard feed." />
      </div>
    </div>
  );
}
