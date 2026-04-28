import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const fetchLeadSources = async () => {
  const res = await fetch("/api/lead-source");
  return res.json();
};

export const useLeadSources = () => {
  return useQuery({
    queryKey: ["leadSources"],
    queryFn: fetchLeadSources,
  });
};

// create
// CREATE
export const useCreateLeadSource = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/lead-source", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result?.message || "Failed to create lead source");
      }

      return result;
    },

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leadSources"] });
    },
  });
};

// DELETE
export const useDeleteLeadSource = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/lead-source/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leadSources"] });
    },
  });
};

// UPDATE
export const useUpdateLeadSource = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: any) => {
      await fetch(`/api/lead-source/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leadSources"] });
    },
  });
};
