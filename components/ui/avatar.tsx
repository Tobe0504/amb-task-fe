import Image from "next/image";

import { cn } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
};

const initialsFromName = (name: string) => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
};

export function Avatar({ src, alt, className, fallbackClassName }: AvatarProps) {
  return (
    <div className={cn("relative h-10 w-10 overflow-hidden rounded-full border bg-muted", className)}>
      {src ? (
        <Image src={src} alt={alt} fill className="object-cover" sizes="40px" />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center text-xs font-semibold text-muted-foreground",
            fallbackClassName,
          )}
        >
          {initialsFromName(alt)}
        </div>
      )}
    </div>
  );
}
