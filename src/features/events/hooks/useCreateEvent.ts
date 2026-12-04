import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateEventPayload } from '../services/event.service';
import { createEvent } from '../services/event.service';

export function useCreateEvent() {
   const queryClient = useQueryClient();

   return useMutation({
      mutationFn: (payload: CreateEventPayload) => createEvent(payload),

      onSuccess: () => {
         console.log('Event created successfully');

         queryClient.invalidateQueries({
            queryKey: ['events'],
         });
      },

      onError: (error) => {
         console.log('Event creation failed:', error);
      },
   });
}
