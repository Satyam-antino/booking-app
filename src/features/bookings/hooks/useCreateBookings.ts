import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import type { Event } from '../../events/types/event.types';
import type { CreateBookingPayload } from '../services/booking.service';
import { createBooking } from '../services/booking.service';

export function useCreateBooking() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: (payload: CreateBookingPayload) => createBooking(payload),

      onMutate: async (payload) => {
         const detailKey = ['events', 'details', payload.eventId];
         const exploreKey = ['events', 'explore'];
         await queryClient.cancelQueries({ queryKey: detailKey });
         await queryClient.cancelQueries({ queryKey: exploreKey });

         const previousDetail = queryClient.getQueryData<Event>(detailKey);

         const previousExplore = queryClient.getQueryData<InfiniteData<Event[]>>(exploreKey);

         queryClient.setQueryData<Event>(detailKey, (old) =>
            old
               ? {
                    ...old,
                    availableSeats: old.availableSeats - payload.seats,
                 }
               : old,
         );

         queryClient.setQueryData<InfiniteData<Event[]>>(exploreKey, (old) =>
            old
               ? {
                    ...old,
                    pages: old.pages.map((page) =>
                       page.map((event) =>
                          event.id === payload.eventId
                             ? {
                                  ...event,
                                  availableSeats: event.availableSeats - payload.seats,
                               }
                             : event,
                       ),
                    ),
                 }
               : old,
         );

         return {
            previousDetail,
            previousExplore,
         };
      },

      onError: (_error, payload, context) => {
         queryClient.setQueryData(['events', 'details', payload.eventId], context?.previousDetail);

         queryClient.setQueryData(['events', 'explore'], context?.previousExplore);
      },

      onSettled: (_data, _error, payload) => {
         queryClient.invalidateQueries({
            queryKey: ['events', 'details', payload.eventId],
         });

         queryClient.invalidateQueries({
            queryKey: ['events', 'explore'],
         });

         queryClient.invalidateQueries({
            queryKey: ['bookings'],
         });
      },
   });
}
