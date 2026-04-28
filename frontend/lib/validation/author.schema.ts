import * as z from "zod";

export const authorSchema = z.object({
  authorUsername: z.string().min(3, "Username must be at least 3 characters"),
  name: z.string().min(3, "Name must be at least 3 characters"),
  about: z.string().min(3, "About must be at least 3 characters"),
});

export type AuthSchema = z.infer<typeof authorSchema>;
