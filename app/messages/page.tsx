"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Clock3, Plus, UsersRound } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import { Separator } from "@/components/ui/separator";
import { fetchSession } from "@/lib/auth";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import type { ChatMessage, ChatRoom, SessionData, User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { createRoomSchema } from "@/lib/validations";

type PeopleUser = User & {
  isFollowing: boolean;
};

type TypingState = Record<string, Set<string>>;

const roomTitle = (room: ChatRoom, currentUserId: string) => {
  if (room.name?.trim()) {
    return room.name;
  }

  const others = (room.members ?? [])
    .filter((member) => member?.id && member.id !== currentUserId)
    .map((member) => member.name || "Unknown");
  return others.join(", ") || "Direct room";
};

const roomExists = (rooms: ChatRoom[], roomId: string) => {
  return rooms.some((entry) => entry.id === roomId);
};

const formatLastActivity = (value: string) => {
  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Just now";
  }

  const diffMs = Math.max(0, Date.now() - timestamp);
  const minuteMs = 60 * 1000;
  const hourMs = 60 * minuteMs;
  const dayMs = 24 * hourMs;

  if (diffMs < hourMs) {
    const minutes = Math.max(1, Math.floor(diffMs / minuteMs));
    return `${minutes}m ago`;
  }

  if (diffMs < dayMs) {
    const hours = Math.floor(diffMs / hourMs);
    return `${hours}h ago`;
  }

  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

export default function MessagesPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [users, setUsers] = useState<PeopleUser[]>([]);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, ChatMessage[]>>({});
  const [typingByRoom, setTypingByRoom] = useState<TypingState>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [draftMessage, setDraftMessage] = useState("");
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [sessionData, roomsData, usersData] = await Promise.all([
          fetchSession(),
          api.get<{ rooms: ChatRoom[] }>("/api/chat/rooms"),
          api.get<{ users: PeopleUser[] }>("/api/users"),
        ]);

        setSession(sessionData);
        setRooms(roomsData.rooms);
        setUsers(usersData.users);

        if (roomsData.rooms.length > 0) {
          setActiveRoomId(roomsData.rooms[0]?.id ?? null);
        }
      } catch {
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const socket = getSocket();

    const handleRoomCreated = ({ room }: { room: ChatRoom }) => {
      setRooms((prev) => {
        if (roomExists(prev, room.id)) {
          return prev;
        }

        return [room, ...prev];
      });

      socket.emit("chat:join-room", { roomId: room.id });
    };

    const handleMessage = ({ roomId, message }: { roomId: string; message: ChatMessage }) => {
      setMessagesByRoom((prev) => {
        const existing = prev[roomId] ?? [];
        if (existing.some((entry) => entry.id === message.id)) {
          return prev;
        }

        return {
          ...prev,
          [roomId]: [...existing, message],
        };
      });

      setRooms((prev) =>
        prev.map((room) =>
          room.id === roomId
            ? {
                ...room,
                updatedAt: message.createdAt,
              }
            : room,
        ),
      );
    };

    const handleTyping = ({ roomId, userId, isTyping }: { roomId: string; userId: string; isTyping: boolean }) => {
      setTypingByRoom((prev) => {
        const current = new Set(prev[roomId] ?? []);

        if (isTyping) {
          current.add(userId);
        } else {
          current.delete(userId);
        }

        return {
          ...prev,
          [roomId]: current,
        };
      });
    };

    const handleNotification = ({ preview }: { preview: string }) => {
      toast.message("New message", { description: preview });
    };

    const handleConnectError = () => {
      toast.error("Messages are temporarily unavailable. Reconnecting...");
    };

    socket.on("chat:room-created", handleRoomCreated);
    socket.on("chat:message", handleMessage);
    socket.on("chat:typing", handleTyping);
    socket.on("chat:notification", handleNotification);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("chat:room-created", handleRoomCreated);
      socket.off("chat:message", handleMessage);
      socket.off("chat:typing", handleTyping);
      socket.off("chat:notification", handleNotification);
      socket.off("connect_error", handleConnectError);
    };
  }, [session]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const socket = getSocket();

    for (const room of rooms) {
      socket.emit("chat:join-room", { roomId: room.id });
    }
  }, [session, rooms]);

  useEffect(() => {
    if (!activeRoomId) {
      return;
    }

    const loadMessages = async () => {
      try {
        const response = await api.get<{ messages: ChatMessage[] }>(`/api/chat/rooms/${activeRoomId}/messages`);
        setMessagesByRoom((prev) => ({
          ...prev,
          [activeRoomId]: response.messages,
        }));
      } catch {
        toast.error("Could not load messages");
      }
    };

    void loadMessages();
  }, [activeRoomId]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const activeRoom = rooms.find((room) => room.id === activeRoomId) ?? null;

  const activeMessages = activeRoomId ? (messagesByRoom[activeRoomId] ?? []) : [];

  const orderedRooms = useMemo(() => {
    return [...rooms].sort((first, second) => {
      const firstTimestamp = new Date(first.updatedAt).getTime();
      const secondTimestamp = new Date(second.updatedAt).getTime();
      return secondTimestamp - firstTimestamp;
    });
  }, [rooms]);

  const roomMemberOptions = useMemo(() => {
    return users.map((user) => ({
      value: user.id,
      label: user.name,
      description: user.email,
      avatarUrl: user.avatarUrl,
    }));
  }, [users]);

  const activeTypingUsers = useMemo(() => {
    if (!activeRoomId || !session?.user.id) {
      return [];
    }

    const typingUsers = Array.from(typingByRoom[activeRoomId] ?? []);

    return typingUsers
      .filter((id) => id !== session.user.id)
      .map((id) => users.find((user) => user.id === id)?.name ?? "Someone");
  }, [activeRoomId, session?.user.id, typingByRoom, users]);

  const createRoom = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = createRoomSchema.safeParse({
      name: newRoomName.trim() || undefined,
      memberIds: selectedMemberIds,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid room details");
      return;
    }

    try {
      setIsCreatingRoom(true);
      const response = await api.post<{ room: ChatRoom }>("/api/chat/rooms", parsed.data);
      setRooms((prev) => {
        if (roomExists(prev, response.room.id)) {
          return prev;
        }

        return [response.room, ...prev];
      });
      setActiveRoomId(response.room.id);
      setSelectedMemberIds([]);
      setNewRoomName("");
      setIsCreateRoomOpen(false);
      toast.success("Room created");

      const socket = getSocket();
      socket.emit("chat:join-room", { roomId: response.room.id });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create room");
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!activeRoomId || !draftMessage.trim()) {
      return;
    }

    const socket = getSocket();
    socket.emit("chat:message", {
      roomId: activeRoomId,
      content: draftMessage.trim(),
    });

    socket.emit("chat:typing", {
      roomId: activeRoomId,
      isTyping: false,
    });

    setDraftMessage("");
  };

  const onDraftChange = (value: string) => {
    setDraftMessage(value);

    if (!activeRoomId) {
      return;
    }

    const socket = getSocket();
    socket.emit("chat:typing", {
      roomId: activeRoomId,
      isTyping: true,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("chat:typing", {
        roomId: activeRoomId,
        isTyping: false,
      });
    }, 1200);
  };

  const openCreateRoomModal = () => {
    setNewRoomName("");
    setSelectedMemberIds([]);
    setIsCreateRoomOpen(true);
  };

  if (isLoading) {
    return <Card><CardContent className="p-4 text-sm text-muted-foreground">Loading messages...</CardContent></Card>;
  }

  if (!session) {
    return null;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Messages</h1>
          <p className="mt-1 text-sm text-muted-foreground">Chat one-on-one or in groups with your circle.</p>
        </div>
        <Button size="sm" className="mt-0.5" onClick={openCreateRoomModal}>
          <Plus className="mr-1.5 h-4 w-4" />
          New room
        </Button>
      </div>
      <div className="grid gap-4 lg:min-h-[calc(100vh-8.5rem)] lg:grid-cols-[340px,minmax(0,1fr)]">
        <Card className="lg:flex lg:h-[calc(100vh-8.5rem)] lg:flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Rooms</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 overflow-y-auto">
            {rooms.length === 0 ? (
              <p className="text-sm text-muted-foreground">No rooms yet. Start one from the top-right button.</p>
            ) : (
              orderedRooms.map((room) => {
                const title = roomTitle(room, session.user.id);
                const members = room.members.filter((member) => member.id !== session.user.id);
                const memberSummary = room.isGroup
                  ? `${room.members.length} people`
                  : "Direct message";

                return (
                  <button
                    key={room.id}
                    type="button"
                    className={cn(
                      "w-full rounded-md px-3 py-2.5 text-left transition-colors",
                      activeRoomId === room.id
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                    )}
                    onClick={() => setActiveRoomId(room.id)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex -space-x-1.5">
                          {members.slice(0, 2).map((member) => (
                            <Avatar
                              key={member.id}
                              src={member.avatarUrl}
                              alt={member.name}
                              className="h-7 w-7 border-2 border-background"
                            />
                          ))}
                          {members.length === 0 ? (
                            <Avatar alt={session.user.name} className="h-7 w-7 border-2 border-background" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{title}</p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs">
                            <UsersRound className="h-3 w-3" />
                            {memberSummary}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs">
                        <Clock3 className="h-3 w-3" />
                        {formatLastActivity(room.updatedAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="min-h-[540px] lg:flex lg:h-[calc(100vh-8.5rem)] lg:flex-col">
          {activeRoom ? (
            <>
              <CardHeader>
                <CardTitle className="text-base">{roomTitle(activeRoom, session.user.id)}</CardTitle>
              </CardHeader>
              <Separator />
              <CardContent className="flex min-h-0 flex-1 flex-col pt-4">
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {activeMessages.length === 0 ? (
                    <EmptyState title="No messages yet" description="Start the conversation with a quick hello." />
                  ) : (
                    activeMessages.map((message) => {
                      const mine = message.sender.id === session.user.id;

                      return (
                        <div
                          key={message.id}
                          className={cn(
                            "flex w-full items-end gap-2",
                            mine ? "justify-end" : "justify-start",
                          )}
                        >
                          {!mine ? (
                            <Avatar
                              src={message.sender.avatarUrl}
                              alt={message.sender.name}
                              className="h-8 w-8 shrink-0 border border-border/70"
                            />
                          ) : null}
                          <div className={cn("max-w-[78%] space-y-1", mine ? "text-right" : "text-left")}>
                            {!mine ? <p className="text-xs font-medium text-muted-foreground">{message.sender.name}</p> : null}
                            <div
                              className={cn(
                                "rounded-2xl px-3 py-2 text-sm shadow-sm",
                                mine
                                  ? "rounded-br-sm bg-primary text-primary-foreground"
                                  : "rounded-bl-sm bg-secondary text-foreground",
                              )}
                            >
                              <p className="break-words whitespace-pre-wrap">{message.content}</p>
                            </div>
                          </div>
                          {mine ? (
                            <Avatar
                              src={session.user.avatarUrl}
                              alt={session.user.name}
                              className="h-8 w-8 shrink-0 border border-border/70"
                            />
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="mt-2 min-h-5 text-xs text-muted-foreground">
                  {activeTypingUsers.length > 0 ? `${activeTypingUsers.join(", ")} typing...` : ""}
                </div>
                <form className="mt-2 flex gap-2" onSubmit={sendMessage}>
                  <Input
                    value={draftMessage}
                    onChange={(event) => onDraftChange(event.target.value)}
                    placeholder="Type a message"
                  />
                  <Button type="submit" disabled={!draftMessage.trim()}>
                    Send
                  </Button>
                </form>
              </CardContent>
            </>
          ) : (
            <CardContent className="p-4">
              <EmptyState title="Pick a room" description="Choose a conversation from the left to start chatting." />
            </CardContent>
          )}
        </Card>
      </div>
      <Dialog open={isCreateRoomOpen} onOpenChange={setIsCreateRoomOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create room</DialogTitle>
            <DialogDescription>Name the room (optional) and choose the people to include.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={createRoom}>
            <div className="space-y-2">
              <Label htmlFor="room-name">Room name</Label>
              <Input
                id="room-name"
                value={newRoomName}
                onChange={(event) => setNewRoomName(event.target.value)}
                placeholder="Team check-in"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-members">Members</Label>
              <MultiSelect
                id="room-members"
                options={roomMemberOptions}
                selectedValues={selectedMemberIds}
                onChange={setSelectedMemberIds}
                placeholder="Select one or more people"
                searchPlaceholder="Find people..."
                emptyText="No matching people"
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isCreatingRoom}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isCreatingRoom || selectedMemberIds.length === 0}>
                {isCreatingRoom ? <ButtonLoader /> : null}
                Create room
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
