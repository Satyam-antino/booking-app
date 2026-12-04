import { z } from 'zod';

export const eventSchema = z.object({
   title: z.string().trim().min(1, 'Event title is required').max(100, 'Title cannot exceed 100 characters'),

   description: z.string().trim().min(1, 'Description is required'),

   date: z
      .string()
      .min(1, 'Event date is required')
      .refine((value) => new Date(value).getTime() > Date.now(), 'Event date must be in the future'),

   venue: z.string().trim().min(1, 'Venue is required'),

   totalSeats: z.number().int('Seats must be a whole number').min(1, 'Minimum 1 seat is required').max(500, 'Maximum 500 seats are allowed'),
});

export type EventFormData = z.infer<typeof eventSchema>;
