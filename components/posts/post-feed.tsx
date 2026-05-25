import { Fragment } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Post } from "@/lib/types";

const formatDate = (value: string) => {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export function PostFeed({ posts, emptyMessage }: { posts: Post[]; emptyMessage: string }) {
  if (posts.length === 0) {
    return <EmptyState title="No updates yet" description={emptyMessage} />;
  }

  return (
    <Card className="overflow-hidden px-4">
      {posts.map((post, index) => (
        <Fragment key={post.id}>
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-3">
              <Avatar src={post.author.avatarUrl} alt={post.author.name} className="h-9 w-9" />
              <div>
                <p className="text-sm font-medium leading-none">{post.author.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(post.createdAt)}</p>
              </div>
            </div>
            <p className="text-sm text-foreground/90">{post.content}</p>
          </div>
          {index < posts.length - 1 ? <Separator /> : null}
        </Fragment>
      ))}
    </Card>
  );
}
