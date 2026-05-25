"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { Post } from "@/lib/types";
import { createPostSchema } from "@/lib/validations";

type PostComposerProps = {
  onCreated: (post: Post) => void;
};

export function PostComposer({ onCreated }: PostComposerProps) {
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const submitPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = createPostSchema.safeParse({ content: content.trim() });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Could not create post");
      return;
    }

    try {
      setIsPosting(true);
      const response = await api.post<{ post: Post }>("/api/posts", parsed.data);
      setContent("");
      onCreated(response.post);
      toast.success("Posted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not post");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Share an update</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={submitPost}>
          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={600}
            placeholder="What are you working on today?"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{content.length}/600</p>
            <Button type="submit" size="sm" disabled={isPosting}>
              {isPosting ? <ButtonLoader /> : null}
              Post
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
