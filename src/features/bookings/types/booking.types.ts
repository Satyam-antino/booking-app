export interface Booking {
   id: string;
   eventId: string;
   attendeeId: string;
   seats: number;
   status: 'confirmed' | 'cancelled';
   bookedAt: string;
}
