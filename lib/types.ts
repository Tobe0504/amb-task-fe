export type User = {
  id: string;
  email: string;
  name: string;
  bio: string;
  role: string;
  location: string;
  avatarUrl: string | null;
  avatarPublicId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RoleOption = {
  _id: string;
  key: string;
  label: string;
  description: string;
};

export type SessionStats = {
  followers: number;
  following: number;
  peopleAvailable: number;
};

export type SessionData = {
  user: User;
  stats: SessionStats;
};

export type ConnectionEntry = {
  user: User;
  followedAt: string;
};

export type Post = {
  id: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
};

export type ChatRoom = {
  id: string;
  name: string;
  isGroup: boolean;
  members: User[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  roomId: string;
  sender: User;
  content: string;
  createdAt: string;
};

export type ApiErrorPayload = {
  message: string;
  code?: string;
  issues?: Array<{ path: string; message: string }>;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  error?: ApiErrorPayload;
};
