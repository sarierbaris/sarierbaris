export type LotRole = "Yazılımcı" | "Tasarımcı" | "Pazarlama" | "Finans" | "Hukuk" | "Diğer";
export type LotStatus = "open" | "pending" | "filled" | "reopened";
export type ApplicationStatus = "pending" | "accepted" | "rejected";
export type MilestoneStatus = "todo" | "in_progress" | "done";

export interface User {
  id: string;
  name: string;
  avatar: string;
  skills: string[];
  bio: string;
}

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  roomId: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  assignedLotId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Application {
  id: string;
  lotId: string;
  roomId: string;
  userId: string;
  pitch: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface Lot {
  id: string;
  roomId: string;
  role: LotRole;
  description: string;
  status: LotStatus;
  acceptedUserId?: string;
  applications: Application[];
  equityShare: number;
  milestonesCompleted: number;
  totalMilestones: number;
  vestingStartedAt?: string;
}

export interface Room {
  id: string;
  title: string;
  pitch: string;
  ownerId: string;
  lots: Lot[];
  messages: Message[];
  milestones: Milestone[];
  createdAt: string;
  tags: string[];
}
