import { z } from 'zod';

export const registerSchema = z.object({
  full_name: z.string().min(2, 'Name is too short').max(80),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a phone number').max(20).optional(),
  password: z.string().min(6, 'Minimum 6 characters'),
  role: z.enum(['passenger', 'driver']),
});
export type RegisterForm = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const driverProfileSchema = z.object({
  full_name: z.string().min(2).max(80),
  phone: z.string().min(7).max(20).optional(),
  bio: z.string().max(500).optional(),
  opted_in: z.boolean(),
  vehicle_model: z.string().min(2).max(60),
  vehicle_registration: z.string().min(2).max(20),
  vehicle_type: z.enum(['hatchback', 'sedan', 'suv', 'auto', 'bike', 'van']),
  vehicle_seats: z.coerce.number().min(2).max(12),
});
export type DriverProfileForm = z.infer<typeof driverProfileSchema>;