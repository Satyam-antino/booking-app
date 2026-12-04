export interface Event {
   id: string;
   title: string;
   description: string;
   date: string;
   venue: string;
   totalSeats: number;
   availableSeats: number;
   coverImage: string | null;
   organizerId: string;
   createdAt: string;
   status: 'active' | 'cancelled';
}
