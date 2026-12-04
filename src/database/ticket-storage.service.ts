import { desc, eq } from 'drizzle-orm';

import { getDatabase } from '../database/db';
import { ticketsTable } from './schema/ticket.schema';

export type Ticket = typeof ticketsTable.$inferSelect;

export type NewTicket = Omit<typeof ticketsTable.$inferInsert, 'id' | 'createdAt'>;

export async function saveTicket(ticket: NewTicket): Promise<void> {
   const db = await getDatabase();

   await db
      .insert(ticketsTable)
      .values({
         ...ticket,
         id: `${ticket.bookingId}`,
         createdAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
         target: ticketsTable.bookingId,
         set: {
            eventTitle: ticket.eventTitle,
            venue: ticket.venue,
            eventDate: ticket.eventDate,
            seats: ticket.seats,
            status: ticket.status,
         },
      });
}

export async function getTickets(attendeeId: string): Promise<Ticket[]> {
   const db = await getDatabase();

   return db.select().from(ticketsTable).where(eq(ticketsTable.attendeeId, attendeeId)).orderBy(desc(ticketsTable.createdAt));
}

export async function updateTicketStatus(bookingId: string, status: 'confirmed' | 'cancelled'): Promise<void> {
   const db = await getDatabase();
   const ticket = await db.select().from(ticketsTable).where(eq(ticketsTable.bookingId, bookingId)).limit(1);

   console.log(ticket, 'ticket found for bookingId:', bookingId);

   if (!ticket) {
      throw new Error(`Ticket with booking ID ${bookingId} not found`);
   }

   await db.update(ticketsTable).set({ status }).where(eq(ticketsTable.bookingId, bookingId));
}

export async function deleteTicket(bookingId: string): Promise<void> {
   const db = await getDatabase();

   await db.delete(ticketsTable).where(eq(ticketsTable.bookingId, bookingId));
}
