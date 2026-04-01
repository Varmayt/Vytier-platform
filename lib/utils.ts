import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, differenceInYears } from "date-fns";

/** Merges Tailwind class names safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Calculates age from date of birth */
export function calculateAge(dob: Date): number {
  return differenceInYears(new Date(), dob);
}

/** Formats a date as "Jan 1, 2024" */
export function formatDate(date: Date): string {
  return format(date, "MMM d, yyyy");
}

/** Formats a datetime as "Jan 1, 2024 at 9:00 AM" */
export function formatDateTime(date: Date): string {
  return format(date, "MMM d, yyyy 'at' h:mm a");
}

/** Converts minutes to "Xh Ym" format */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m > 0 ? `${m}m` : ""}`.trim() : `${m}m`;
}
