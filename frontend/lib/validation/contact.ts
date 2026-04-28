import * as z from "zod";

export const contactSchema = z.object({
  name: z.string().min(5, "Name is required!"),
  phone: z.string().min(5, "Phone number is required!"),
  email: z.string().email("Email is required!"),
  message: z.string().min(5, "Message is required!"),
});

export type contactSchema = z.infer<typeof contactSchema>;
