import * as z from "zod";

export const tagsSchema = z.object({
  title: z.string(),
});

export type NewsSchema = z.infer<typeof tagsSchema>;
