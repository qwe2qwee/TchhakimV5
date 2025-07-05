import { z } from "zod";

// 🔐 Schema validation (created once, reused)
export const SignUpSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name cannot exceed 50 characters")
    .regex(
      /^[a-zA-Z\s\u0600-\u06FF]+$/,
      "Name can only contain letters and spaces"
    ),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .toLowerCase()
    .refine((email) => email.includes("@") && email.includes("."), {
      message: "Please enter a valid email address",
    }),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, number, and special character"
    ),
  phone: z
    .string()
    .min(6, "Phone number must be at least 6 digits")
    .max(15, "Phone number cannot exceed 15 digits")
    .regex(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number")
    .transform((phone) => phone.replace(/\s+/g, "")),
});
