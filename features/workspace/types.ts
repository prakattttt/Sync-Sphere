import type { TaskStatus } from "@/components/ui/status-chip";

export type Role = "owner" | "admin" | "member";

export type Member = {
  id: string;
  name: string;
  initials: string;
  role: Role;
  email?: string;
  online?: boolean;
  /** Where the member currently is, when presence is available. */
  location?: string;
};

export type Workspace = {
  id: string;
  slug: string;
  name: string;
  initials: string;
  role: Role;
  members: number;
};

export type Room = {
  id: string;
  slug: string;
  name: string;
  topic: string | null;
  isPrivate: boolean;
  unread: number;
  memberCount: number;
  lastAuthor: string | null;
  lastMessage: string | null;
  /** Short label such as "12m" or "Yesterday"; null when the room has no messages. */
  lastAt: string | null;
};

/** The signed-in user, as the shell needs it. */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  initials: string;
};

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  room: string | null;
  /** Short human label, e.g. "Fri" or "Next week". */
  due: string;
  dueSoon: boolean;
};

export type ActivityKind =
  | "task"
  | "room"
  | "doc"
  | "comment"
  | "workspace"
  | "member";

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  actor: string;
  actorInitials: string;
  verb: string;
  target: string;
  time: string;
};

export type DocItem = {
  id: string;
  title: string;
  updated: string;
  editor: { id: string; name: string; initials: string } | null;
};

export type WorkspaceDashboard = {
  myTasks: Task[];
  myDueSoon: number;
  taskSummary: {
    open: number;
    inProgress: number;
    dueSoon: number;
  };
  documentCount: number;
  documents: DocItem[];
  activity: ActivityItem[];
};

/** What every workspace Server Action returns. Never throws for expected failures. */
export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; message: string; field?: string };
