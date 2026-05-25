"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AvatarUploaderProps = {
  user: User;
  onUpdated: (user: User) => void;
};

const acceptedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

export function AvatarUploader({ user, onUpdated }: AvatarUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const onFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;

    if (!selected) {
      setFile(null);
      return;
    }

    if (!acceptedTypes.includes(selected.type)) {
      toast.error("Use a JPEG, PNG, WebP, or GIF image");
      event.target.value = "";
      return;
    }

    if (selected.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2MB or smaller");
      event.target.value = "";
      return;
    }

    setFile(selected);
  };

  const upload = async () => {
    if (!file) {
      toast.error("Select an image first");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setIsUploading(true);
      const response = await api.post<{ user: User }>("/api/users/me/avatar", formData, true);
      onUpdated(response.user);
      setFile(null);
      toast.success("Avatar updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile image</CardTitle>
        <CardDescription>Use a clear photo to make your profile easy to spot.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar src={user.avatarUrl} alt={user.name} className="h-14 w-14" />
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <input
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
          className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-sm file:font-medium"
          onChange={onFileSelect}
        />
        <Button onClick={upload} disabled={isUploading || !file}>
          <>{isUploading ? <ButtonLoader /> : null}Upload avatar</>
        </Button>
      </CardContent>
    </Card>
  );
}
