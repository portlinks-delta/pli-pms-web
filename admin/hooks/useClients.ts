import { useState } from "react";
import { toast } from "sonner";
export function useClients() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClients = async (params?: { page?: number; limit?: number; search?: string }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append("page", params.page.toString());
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.search) queryParams.append("search", params.search);

      const response = await fetch(`/api/client?${queryParams.toString()}`);

      if (!response.ok) throw new Error("Failed to fetch clients");

      const data = await response.json();
      console.log("Fetched clients:", data);
      return data;
    } catch (error: any) {
      toast.error(error.message || "Error loading clients");
      return { clients: [] };
    }
  };

  const createClient = async (formData: any) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to create client");

      const data = await response.json();
      toast.success("Lead Saved Successfully");
      return data;
    } catch (error: any) {
      toast.error(error.message);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateClient = async (id: string, formData: any) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/client/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to update client");

      const data = await response.json();
      toast.success("Client Updated Successfully");
      return data;
    } catch (error: any) {
      toast.error(error.message);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteClient = async (id: string) => {
    try {
      const response = await fetch(`/api/client/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete client");

      return true;
    } catch (error: any) {
      toast.error(error.message || "Delete failed");
      throw error;
    }
  };

  return {
    fetchClients,
    createClient,
    updateClient,
    deleteClient,
    isSubmitting,
  };
}
