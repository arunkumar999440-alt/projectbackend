
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters"),

  email: z.string()
    .trim()
    .email("Enter a valid email"),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
});

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Enter a valid email"),

  password: z.string()
    .min(1, "Password is required")
});

export const bookSchema = z.object({
  title: z.string().trim().min(1),
  author: z.string().trim().min(1),
  isbn: z.string().trim().min(1),
  category: z.string().trim().min(1),
  description: z.string().optional(),
  publisher: z.string().optional(),
  publishedYear: z.coerce.number().int().optional(),
  image: z.string().optional(),
  copies: z.coerce.number().int().min(0),
  price: z.coerce.number().min(0).optional()
});

export const updateBookSchema = z.object({
  title: z.string().trim().min(1).optional(),
  author: z.string().trim().min(1).optional(),
  isbn: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  description: z.string().optional(),
  publisher: z.string().optional(),
  publishedYear: z.coerce.number().int().optional(),
  image: z.string().optional(),
  copies: z.coerce.number().int().min(0).optional(),
  price: z.coerce.number().min(0).optional(),
  stockAction: z.enum(["increase", "decrease"]).optional(),
  stockQuantity: z.coerce.number().int().min(1).optional()
});
