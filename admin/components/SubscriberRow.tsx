"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import { generateSignature } from "@/lib/signature";

type Subscriber = {
  _id: string;
  email: string;
  status: "subscribed" | "unsubscribed";
  createdAt: string;
};

type SubscriberRowProps = {
  subscriber: Subscriber;
};

const SubscriberRow = ({ subscriber }: SubscriberRowProps) => {
  const queryClient = useQueryClient();

  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: "subscribed" | "unsubscribed") => {
      const payload = { status: newStatus };
      const signature = generateSignature(payload);

      const res = await fetch(`/api/subscribe/${subscriber._id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature ?? "",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      return data;
    },
    onSuccess: (data) => {
      toast.success("Status updated successfully");
      queryClient.setQueryData(
        ["subscriber", subscriber._id],
        data.updatedSubscriber,
      );
      queryClient.invalidateQueries({ queryKey: ["subscribers"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update status");
    },
  });

  const handleStatusChange = (newStatus: "subscribed" | "unsubscribed") => {
    updateStatusMutation.mutate(newStatus);
  };

  return (
    <Select
      value={subscriber.status}
      onValueChange={handleStatusChange}
      disabled={updateStatusMutation.isPending}
    >
      <SelectTrigger
        className={`w-full ${subscriber.status.toLowerCase() === "subscribed"
          ? "text-green-600"
          : "text-orange-300"
          } ${updateStatusMutation.isPending ? "opacity-50" : ""}`}
        disabled={updateStatusMutation.isPending}
      >
        <SelectValue placeholder="Status" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="subscribed">SUBSCRIBED</SelectItem>
        <SelectItem value="unsubscribed">UNSUBSCRIBED</SelectItem>
      </SelectContent>
    </Select>
  );
};

export default SubscriberRow;
