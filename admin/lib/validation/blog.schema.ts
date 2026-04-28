import * as z from "zod";

export const blogSchema = z.object({
  title: z.string().min(5, "Title should be atleast 5 characters long."),
  slug: z.string(),
  content: z
    .string()
    .min(10, "Blog content should be atleast 10  characters long."),
  author: z.string().min(1, "Author is required"),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
});

export type BlogSchema = z.infer<typeof blogSchema>;
