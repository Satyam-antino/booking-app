import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTicketStatus } from '../../../database/ticket-storage.service';

import { cancelBooking } from '../services/booking.service';

export function useCancelBooking() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: async (bookingId: string) => {
         console.log('Cancelling booking with ID:', bookingId);
         const booking = await cancelBooking(bookingId);

         await updateTicketStatus(String(bookingId), 'cancelled');

         return booking;
      },

      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['bookings'] });
         queryClient.invalidateQueries({ queryKey: ['events'] });
         queryClient.invalidateQueries({ queryKey: ['local-tickets'] });
      },
   });
}
