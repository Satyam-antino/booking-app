import { apiClient } from '../../../services/api/api-client';
import type { Event } from '../../events/types/event.types';
import type { Booking } from '../types/booking.types';

export type CreateBookingPayload = Omit<Booking, 'id'>;

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
   const eventResponse = await apiClient.get<Event>(`/events/${payload.eventId}`);

   const event = eventResponse.data;

   if (event.status !== 'active') {
      throw new Error('This event is no longer active');
   }

   if (payload.seats < 1 || payload.seats > 4) {
      throw new Error('You can book between 1 and 4 seats');
   }

   if (event.availableSeats < payload.seats) {
      throw new Error('Not enough seats available');
   }

   const remainingSeats = event.availableSeats - payload.seats;

   await apiClient.patch<Event>(`/events/${payload.eventId}`, {
      availableSeats: remainingSeats,
   });

   try {
      const response = await apiClient.post<Booking>('/bookings', payload);

      return response.data;
   } catch (error) {
      await apiClient.patch<Event>(`/events/${payload.eventId}`, {
         availableSeats: event.availableSeats,
      });

      throw error;
   }
}

export async function getMyBookings(attendeeId: string): Promise<Booking[]> {
   const response = await apiClient.get<Booking[]>('/bookings', {
      params: { attendeeId },
   });

   return response.data;
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
   const bookingResponse = await apiClient.get<Booking>(`/bookings/${bookingId}`);
   const booking = bookingResponse.data;
   if (booking.status === 'cancelled') {
      throw new Error('This booking is already cancelled');
   }
   const eventResponse = await apiClient.get<Event>(`/events/${booking.eventId}`);

   const event = eventResponse.data;

   const cancelledBooking = await apiClient.patch<Booking>(`/bookings/${bookingId}`, { status: 'cancelled' });

   try {
      await apiClient.patch<Event>(`/events/${booking.eventId}`, {
         availableSeats: Math.min(event.totalSeats, event.availableSeats + booking.seats),
      });

      return cancelledBooking.data;
   } catch (error) {
      await apiClient.patch<Booking>(`/bookings/${bookingId}`, { status: 'confirmed' });

      throw error;
   }
}
export async function getBookingsByEvent(eventId: string): Promise<Booking[]> {
   console.log(`Fetching bookings for event ID: ${eventId}`);
   const response = await apiClient.get<Booking[]>('/bookings', {
      params: { eventId },
   });

   console.log(`Found ${response.data.length} bookings for event ID: ${eventId}`);

   return response.data;
}

export async function cancelEventBookings(eventId: string): Promise<void> {
   const bookings = await getBookingsByEvent(eventId);
   const confirmedBookings = bookings.filter((booking) => booking.status === 'confirmed');
   await Promise.all(
      confirmedBookings.map((booking) =>
         apiClient.patch<Booking>(`/bookings/${booking.id}`, {
            status: 'cancelled',
         }),
      ),
   );
}
