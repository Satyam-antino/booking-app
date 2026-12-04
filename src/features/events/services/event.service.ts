import { apiClient } from '../../../services/api/api-client';
import type { Event } from '../types/event.types';

export type CreateEventPayload = Omit<Event, 'id'>;

export async function createEvent(payload: CreateEventPayload): Promise<Event> {
   const response = await apiClient.post<Event>('/events', payload);

   return response.data;
}

export async function getMyEvents(organizerId: string): Promise<Event[]> {
   const response = await apiClient.get<Event[]>('/events', {
      params: {
         organizerId,
      },
   });

   return response.data;
}

export async function cancelEvent(eventId: string): Promise<Event> {
   const response = await apiClient.patch<Event>(`/events/${eventId}`, {
      status: 'cancelled',
   });

   return response.data;
}

export async function getEvents(page: number, limit: number): Promise<Event[]> {
   const response = await apiClient.get<Event[]>('/events', {
      params: {
         status: 'active',
         _page: page,
         _limit: limit,
      },
   });

   return Array.isArray(response.data) ? response.data : [];
}

export async function getEventById(eventId: string): Promise<Event> {
   const response = await apiClient.get<Event>(`/events/${eventId}`);

   return response.data;
}

export async function updateAvailableSeats(eventId: string, availableSeats: number): Promise<Event> {
   const response = await apiClient.patch<Event>(`/events/${eventId}`, {
      availableSeats,
   });

   return response.data;
}
