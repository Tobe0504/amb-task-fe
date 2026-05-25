"use client";

import Link from "next/link";
import { Briefcase, MapPin } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { User } from "@/lib/types";
import { formatRoleKey } from "@/lib/role";

import { FollowToggle } from "./follow-toggle";

export type PeopleUser = User & {
  isFollowing: boolean;
};

type UserCardProps = {
  user: PeopleUser;
  onUpdate: (userId: string, isFollowing: boolean) => void;
};

export function UserCard({ user, onUpdate }: UserCardProps) {
  return (
    <div className="grid gap-4 py-4 sm:grid-cols-[1fr,auto] sm:items-start">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar src={user.avatarUrl} alt={user.name} className="h-11 w-11" />
        <div className="min-w-0 space-y-2">
          <div className="space-y-1">
            <p className="truncate text-sm font-semibold leading-none">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {user.role ? (
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3 w-3" />
                {formatRoleKey(user.role)}
              </span>
            ) : null}
            {user.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {user.location}
              </span>
            ) : null}
          </div>
          {user.bio ? <p className="max-w-xl text-sm text-foreground/85">{user.bio}</p> : null}
        </div>
      </div>
      <div className="flex items-center gap-2 sm:flex-col sm:items-end">
        <Badge variant="outline">{user.isFollowing ? "Following" : "Not following"}</Badge>
        <div className="flex items-center gap-2">
          <FollowToggle userId={user.id} isFollowing={user.isFollowing} onChange={(next) => onUpdate(user.id, next)} compact />
          <Button asChild size="sm" variant="ghost">
            <Link href={`/people/${user.id}`}>View profile</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
