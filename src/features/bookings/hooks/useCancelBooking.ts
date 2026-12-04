import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelBooking } from '../services/booking.service';

export function useCancelBooking() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: (bookingId: string) => cancelBooking(bookingId),

      onSuccess: () => {
         console.log('Booking cancelled successfully');

         queryClient.invalidateQueries({
            queryKey: ['bookings'],
         });

         queryClient.invalidateQueries({
            queryKey: ['events'],
         });
      },

      onError: (error) => {
         console.log('Booking cancellation failed:', error);
      },
   });
}
