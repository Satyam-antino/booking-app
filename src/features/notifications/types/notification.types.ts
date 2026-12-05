export interface AppNotification {
   id?: string;
   attendeeId: string;
   eventId: string;
   title: string;
   message: string;
   type: 'event_cancelled';
   isRead: boolean;
   createdAt: string;
}
