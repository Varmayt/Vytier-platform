"use client";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export interface Recipient {
  id: string;
  name: string;
  email?: string | null;
  dateOfBirth?: string | null;
  healthConditions: string[];
  address?: string | null;
  guardianId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { carePlans: number };
  careTeams?: any[];
  appointments?: any[];
}

export function useRecipients() {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecipients = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recipients");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRecipients(data);
    } catch (err: any) {
      setError(err.message);
      toast.error("Failed to load recipients");
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecipient = async (data: any) => {
    try {
      const res = await fetch("/api/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create");
      }
      const newRecipient = await res.json();
      setRecipients((prev) => [newRecipient, ...prev]);
      toast.success("Recipient added successfully");
      return newRecipient;
    } catch (err: any) {
      toast.error(err.message);
      throw err;
    }
  };

  const updateRecipient = async (id: string, data: any) => {
    try {
      const res = await fetch(`/api/recipients/${id}`, { 
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setRecipients((prev) => prev.map((r) => (r.id === id ? updated : r)));
      toast.success("Profile updated");
      return updated;
    } catch (err: any) {
      toast.error(err.message);
      throw err;
    }
  };

  const deleteRecipient = async (id: string) => {
    try {
      const res = await fetch(`/api/recipients/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setRecipients((prev) => prev.filter((r) => r.id !== id));
      toast.success("Recipient removed");
    } catch (err: any) {
      toast.error(err.message);
      throw err;
    }
  };

  useEffect(() => {
    fetchRecipients();
  }, [fetchRecipients]);

  return {
    recipients,
    loading,
    error,
    refresh: fetchRecipients,
    createRecipient,
    updateRecipient,
    deleteRecipient,
  };
}
