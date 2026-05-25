"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { api } from "@/lib/api";

type FollowToggleProps = {
  userId: string;
  isFollowing: boolean;
  onChange: (next: boolean) => void;
  compact?: boolean;
};

export function FollowToggle({ userId, isFollowing, onChange, compact = false }: FollowToggleProps) {
  const [isLoading, setIsLoading] = useState(false);

  const toggle = async () => {
    try {
      setIsLoading(true);
      if (isFollowing) {
        await api.delete(`/api/relationships/${userId}/follow`);
        onChange(false);
        toast.success("Unfollowed");
      } else {
        await api.post(`/api/relationships/${userId}/follow`);
        onChange(true);
        toast.success("Following");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update follow status");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button size={compact ? "sm" : "default"} variant={isFollowing ? "outline" : "default"} onClick={toggle} disabled={isLoading}>
      {isLoading ? <ButtonLoader /> : null}
      {isFollowing ? "Unfollow" : "Follow"}
    </Button>
  );
}
