import { useQuery } from '@tanstack/react-query';
import { getEventById } from '../services/event.service';

export function useEventDetails(eventId: string) {
   return useQuery({
      queryKey: ['events', 'details', eventId],

      queryFn: () => getEventById(eventId),

      enabled: !!eventId,
   });
}
