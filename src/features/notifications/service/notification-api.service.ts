import { getBookingsByEvent } from '../../../features/bookings/services/booking.service';
import { apiClient } from '../../../services/api/api-client';
import type { AppNotification } from '../types/notification.types';

export async function createNotification(notification: AppNotification): Promise<AppNotification> {
   const response = await apiClient.post<AppNotification>('/notifications', notification);

   return response.data;
}

export async function getMyNotifications(attendeeId: string): Promise<AppNotification[]> {
   const response = await apiClient.get<AppNotification[]>('/notifications', {
      params: { attendeeId },
   });

   return response.data;
}

export async function createEventCancellationNotifications(eventId: string, eventTitle: string): Promise<void> {
   console.log(`Creating cancellation notifications for event ID: ${eventId}, title: "${eventTitle}"`);
   const bookings = await getBookingsByEvent(eventId);

   console.log(`Found ${bookings.length} bookings for event ID: ${eventId}`);

   const confirmedBookings = bookings.filter((booking) => booking.status === 'confirmed');

   await Promise.all(
      confirmedBookings.map((booking) =>
         createNotification({
            attendeeId: String(booking.attendeeId),
            eventId,
            title: 'Event Cancelled',
            message: `The event "${eventTitle}" has been cancelled by the organizer.`,
            type: 'event_cancelled',
            isRead: false,
            createdAt: new Date().toISOString(),
         }),
      ),
   );
}
export async function markNotificationAsRead(notificationId: string): Promise<void> {
   await apiClient.patch(`/notifications/${notificationId}`, {
      isRead: true,
   });
}
