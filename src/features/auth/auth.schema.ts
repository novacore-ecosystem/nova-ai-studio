import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "pages.usernameRequired"),
  password: z.string().min(1, "pages.passwordRequired"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
