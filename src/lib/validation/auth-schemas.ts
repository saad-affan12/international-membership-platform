import { z } from "zod";

export const passwordStrengthSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password cannot exceed 128 characters.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must include at least one special character (e.g., @, #, !, $)."
  );

export const registerInputSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name cannot exceed 120 characters."),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .toLowerCase(),
    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid international phone number.")
      .max(30, "Phone number is too long.")
      .regex(/^[+\d\s\-()]{7,30}$/, "Phone number contains invalid characters."),
    country: z
      .string()
      .trim()
      .min(2, "Please select a valid country."),
    password: passwordStrengthSchema,
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: "You must accept the Terms and Conditions to register.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const loginInputSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordInputSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
});

export const resetPasswordInputSchema = z
  .object({
    token: z.string().trim().min(16, "Reset token is missing or invalid."),
    password: passwordStrengthSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const profileUpdateInputSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s\-()]{7,30}$/, "Enter a valid phone number."),
  dateOfBirth: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Enter a valid date of birth."
    ),
  address: z.string().trim().max(250).optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  country: z.string().trim().min(2).max(10),
  postalCode: z.string().trim().max(30).optional().default(""),
});

export const adminUserActionSchema = z.discriminatedUnion("actionType", [
  z.object({
    actionType: z.literal("SET_ACCOUNT_STATUS"),
    accountStatus: z.enum(["ACTIVE", "SUSPENDED", "PENDING_VERIFICATION"]),
  }),
  z.object({
    actionType: z.literal("REVIEW_KYC"),
    decision: z.enum(["APPROVED", "REJECTED"]),
    rejectionReason: z.string().trim().max(500).optional(),
  }),
]);
