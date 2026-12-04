import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelEventBookings } from '../../bookings/services/booking.service';
import { cancelEvent } from '../services/event.service';

export function useCancelEvent() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: async (eventId: string) => {
         const cancelledEvent = await cancelEvent(eventId);

         await cancelEventBookings(eventId);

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
