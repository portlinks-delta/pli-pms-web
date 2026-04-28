import * as z from "zod";

export const newsSchema = z.object({
  title: z.string().min(5, "Title must be at least 3 characters"),
  description: z.string().min(30, "Description must be at least 30 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  content: z.string().min(30, "Content must be at least 30 characters"),
  author: z.string().min(1, "Author is required"),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
});

export type NewsSchema = z.infer<typeof newsSchema>;
