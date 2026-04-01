import { useState, useEffect } from "react";
import { toast } from "sonner";
import { AppointmentData, CareNoteData } from "@/types";

export interface RecipientSummary {
  recipient: {
    id: string;
    name: string;
    healthcareConditions: string[];
    linkedUserId: string | null;
  };
  upcomingApts: AppointmentData[];
  totalVisits: number;
  activeCaregivers: number;
  recentNotes: CareNoteData[];
  allAppointments: AppointmentData[];
}

export function useRecipientData() {
  const [data, setData] = useState<RecipientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [notLinked, setNotLinked] = useState(false);

  const fetchFullRecipientData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recipients/me"); // Custom endpoint for recipient session
      if (res.status === 404) {
        setNotLinked(true);
      } else if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        toast.error("Failed to load recipient dashboard");
      }
    } catch (e) {
      toast.error("Error loading data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFullRecipientData();
  }, []);

  return { data, loading, notLinked, refresh: fetchFullRecipientData };
}
