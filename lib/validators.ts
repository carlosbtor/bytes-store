import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email().max(100),
  password: z.string().min(8).max(64),
  name: z.string().min(2).max(50),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const productSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).default(""),
  price: z.number().min(0.01).max(99999.99),
  stock: z.number().int().min(0).max(9999),
});

export const cartItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

export const updateCartSchema = z.object({
  cartItemId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

export const deleteCartSchema = z.object({
  cartItemId: z.number().int().positive(),
});
