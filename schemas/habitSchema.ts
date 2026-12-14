import { z } from 'zod';

export const habitFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Habit title must be at least 2 characters')
    .max(50, 'Habit title cannot exceed 50 characters'),
  description: z
    .string()
    .trim()
    .max(200, 'Description cannot exceed 200 characters')
    .optional()
    .default(''),
  category: z.enum([
    'health',
    'fitness',
    'mindfulness',
    'learning',
    'productivity',
    'finance',
    'social',
    'other',
  ]),
  frequency: z.enum(['daily', 'weekdays', 'weekends', 'weekly']),
  targetPerDay: z
    .number()
    .int('Target must be a whole number')
    .min(1, 'Target must be at least 1')
    .max(20, 'Target cannot exceed 20'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
  reminderEnabled: z.boolean().default(false),
  reminderHour: z.number().int().min(0).max(23).default(9),
  reminderMinute: z.number().int().min(0).max(59).default(0),
});

export type HabitFormValues = z.infer<typeof habitFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = loginSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(40, 'Name cannot exceed 40 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
