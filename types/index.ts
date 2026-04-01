import { UserRole, AppointmentStatus, InvitationStatus } from "@prisma/client";

export type { UserRole, AppointmentStatus, InvitationStatus };

export interface UserProfile {
  id: string;
  clerkId: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl: string | null;
  phone: string | null;
  createdAt: Date;
}

export interface CaregiverProfileData {
  id: string;
  userId: string;
  yearsExperience: number | null;
  occupations: string[];
  skills: string[];
  certificates: string[];
  ratePerHour: number | null;
  location: string | null;
  specializedSkills: string[];
}

export interface RecipientData {
  id: string;
  guardianId: string;
  linkedUserId: string | null;
  name: string;
  email: string | null;
  dateOfBirth: Date | null;
  healthConditions: string[];
  address: string | null;
  createdAt: Date;
  carePlans?: CarePlanData[];
  careTeams?: { caregiver: UserProfile }[];
  _count?: { carePlans: number };
}

export interface RecipientSummary extends RecipientData {
  upcomingAppointments: AppointmentData[];
  completedCount: number;
  caregiverCount: number;
  recentNotes: CareNoteData[];
  allAppointments: AppointmentData[];
}

export interface CarePlanData {
  id: string;
  recipientId: string;
  goal: string;
  tasks: TaskData[];
  createdAt: Date;
  _count?: { tasks: number };
}

export interface TaskData {
  id: string;
  carePlanId: string;
  description: string;
  frequency: string;
  isCompleted: boolean;
}

export interface AppointmentData {
  id: string;
  caregiverId: string;
  recipientId: string;
  carePlanId: string | null;
  scheduledAt: string | Date;
  durationMins: number;
  status: AppointmentStatus;
  notes: string | null;
  clockInTime: Date | null;
  clockOutTime: Date | null;
  caregiver: { id: string; name: string; image?: string | null; avatarUrl?: string | null };
  recipient: { id: string; name: string };
  carePlan?: { id: string; goal: string };
  careNote?: CareNoteData;
}

export interface InvitationData {
  id: string;
  senderId: string;
  recipientEmail: string;
  type: "CAREGIVER_INVITE" | "RECIPIENT_INVITE";
  status: InvitationStatus;
  metadata: Record<string, string> | null;
  token: string;
  expiresAt: Date;
  sender?: UserProfile;
}

export interface CareNoteData {
  id: string;
  appointmentId: string;
  caregiverId: string;
  recipientId: string;
  summary: string;
  observations: string | null;
  tasksCompleted: string[];
  createdAt: Date | string;
  caregiver?: { id: string; name: string; image?: string | null; avatarUrl?: string | null };
}

export interface NotificationData {
  id: string;
  userId: string;
  title: string;
  body: string;
  isRead: boolean;
  link: string | null;
  createdAt: Date | string;
}

export interface AvailabilitySlot {
  id: string;
  caregiverId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
  blockReason: string | null;
}

export interface EmergencyContactData {
  id: string;
  userId: string;
  name: string;
  phone: string;
  relation: string;
}

export interface MessageData {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: Date | string;
  sender?: UserProfile;
}
