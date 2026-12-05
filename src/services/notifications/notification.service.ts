import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
   handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
   }),
});

export async function requestNotificationPermission(): Promise<boolean> {
   const { status: existingStatus } = await Notifications.getPermissionsAsync();

   let finalStatus = existingStatus;

   if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
   }

   if (finalStatus !== 'granted') {
      return false;
   }

   if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('event-reminders', {
         name: 'Event Reminders',
         importance: Notifications.AndroidImportance.HIGH,
      });
   }

   return true;
}

export async function scheduleEventReminder(eventId: string, eventTitle: string, eventDate: string): Promise<string | null> {
   const permissionGranted = await requestNotificationPermission();

   if (!permissionGranted) {
      return null;
   }

   const eventTime = new Date(eventDate).getTime();
   const reminderTime = eventTime - 60 * 60 * 1000;

   if (reminderTime <= Date.now()) {
      return null;
   }

   console.log(`Scheduling reminder for event "${eventTitle}" at ${new Date(reminderTime).toLocaleString()}`);

   return Notifications.scheduleNotificationAsync({
      content: {
         title: 'Event Reminder',
         body: `${eventTitle} starts in 1 hour!`,
         data: { eventId },
      },
      trigger: {
         type: Notifications.SchedulableTriggerInputTypes.DATE,
         date: new Date(reminderTime),
         channelId: 'event-reminders',
      },
   });
}

export async function cancelEventReminder(notificationId: string): Promise<void> {
   await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function sendEventCancellationNotification(eventId: string, eventTitle: string): Promise<void> {
   const permissionGranted = await requestNotificationPermission();

   if (!permissionGranted) {
      console.log('Notification permission not granted');
      return;
   }

   await Notifications.scheduleNotificationAsync({
      content: {
         title: 'Event Cancelled',
         body: `The event "${eventTitle}" has been cancelled by the organizer.`,
         data: { eventId },
      },
      trigger: null,
   });
}

export async function showCancellationNotification(eventId: string, title: string, message: string): Promise<void> {
   const permissionGranted = await requestNotificationPermission();

   if (!permissionGranted) return;

   await Notifications.scheduleNotificationAsync({
      content: {
         title,
         body: message,
         data: { eventId },
      },
      trigger: null,
   });
}
