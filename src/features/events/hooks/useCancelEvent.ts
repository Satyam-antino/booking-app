import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelEventBookings } from '../../bookings/services/booking.service';
import { cancelEvent } from '../services/event.service';

import { createEventCancellationNotifications } from '../../notifications/service/notification-api.service';
import { Event } from '../types/event.types';

export function useCancelEvent() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: async (event: Event) => {
         console.log('Cancelling event with ID:', event.id);
         await createEventCancellationNotifications(event.id, event.title);
         console.log('Event cancellation notifications sent');

         const cancelledEvent = await cancelEvent(event.id);
         console.log('Event cancelled:', cancelledEvent);

         await cancelEventBookings(event.id);

         return cancelledEvent;
      },

      onSuccess: () => {
         console.log('Event and associated bookings cancelled');

         queryClient.invalidateQueries({
            queryKey: ['events'],
         });

         queryClient.invalidateQueries({
            queryKey: ['bookings'],
         });
      },

      onError: (error) => {
         console.log('Event cancellation failed:', error);
      },
   });
}
