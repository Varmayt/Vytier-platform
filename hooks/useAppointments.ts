import { useState } from "react";
import { toast } from "sonner";

export interface AppointmentWithDetails {
  id: string;
  caregiverId: string;
  recipientId: string;
  carePlanId?: string | null;
  scheduledAt: string;
  durationMins: number;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  notes?: string | null;
  clockInTime?: string | null;
  clockOutTime?: string | null;
  createdAt: string;
  updatedAt: string;
  caregiver: { id: string; name: string; image: string | null };
  recipient: { id: string; name: string };
  carePlan?: { id: string; goal: string } | null;
}

export function useAppointments() {
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAppointments = async (filters?: { recipientId?: string; caregiverId?: string; status?: string; from?: string; to?: string }) => {
    setLoading(true);
    try {
      const query = new URLSearchParams(filters as any).toString();
      const res = await fetch(`/api/appointments?${query}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
        return data;
      }
    } catch (e) {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async (data: any) => {
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success("Appointment booked successfully");
        return { success: true, data: result };
      } else {
        toast.error(result.error || "Booking failed");
        return { success: false, error: result.error };
      }
    } catch (e) {
      toast.error("Booking failed");
      return { success: false };
    }
  };

  const updateAppointmentStatus = async (id: string, status?: string, clockInTime?: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, clockInTime }),
      });

      if (res.ok) {
        if (status) toast.success(`Appointment ${status.toLowerCase()}`);
        return true;
      } else {
        const err = await res.json();
        toast.error(err.error || "Update failed");
      }
    } catch (e) {
      toast.error("Update failed");
    }
    return false;
  };

  return {
    appointments,
    loading,
    fetchAppointments,
    createAppointment,
    updateAppointmentStatus,
  };
}
