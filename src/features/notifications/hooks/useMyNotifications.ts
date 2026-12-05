import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { getMyNotifications, markNotificationAsRead } from '../service/notification-api.service';

import { useAuthStore } from '../../../store/auth.store';

import { showCancellationNotification } from '../../../services/notifications/notification.service';

export function useMyNotifications() {
   const user = useAuthStore((state) => state.user);
   const queryClient = useQueryClient();

   const processingIds = useRef(new Set<string>());

   const query = useQuery({
      queryKey: ['notifications', user?.id],
      queryFn: () => getMyNotifications(user!.id),
      enabled: !!user?.id,
      refetchInterval: 15000,
   });

   useEffect(() => {
      if (!query.data) return;

      const processNotifications = async () => {
         for (const notification of query.data) {
            if (notification.isRead || !notification.id || processingIds.current.has(notification.id)) {
               continue;
            }

            processingIds.current.add(notification.id);

            try {
               await showCancellationNotification(notification.eventId, notification.title, notification.message);

               await markNotificationAsRead(notification.id);
            } catch (error) {
               console.error('Notification processing failed:', error);
            } finally {
               processingIds.current.delete(notification.id);
            }
         }

         queryClient.invalidateQueries({
            queryKey: ['notifications', user?.id],
         });
      };

      processNotifications();
   }, [query.data, queryClient, user?.id]);

   return query;
}
