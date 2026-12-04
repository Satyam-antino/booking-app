import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const ticketsTable = sqliteTable('tickets', {
   id: text('id').primaryKey(),

   bookingId: text('booking_id').notNull().unique(),

   eventId: text('event_id').notNull(),

   attendeeId: text('attendee_id').notNull(),

   eventTitle: text('event_title').notNull(),

   venue: text('venue').notNull(),

   eventDate: text('event_date').notNull(),

   seats: integer('seats').notNull(),

   status: text('status', {
      enum: ['confirmed', 'cancelled'],
   }).notNull(),

   bookedAt: text('booked_at').notNull(),

   createdAt: text('created_at').notNull(),
});
