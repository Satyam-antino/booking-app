import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/auth.store';
import { getMyEvents } from '../services/event.service';

export function useMyEvents() {
   const user = useAuthStore((state) => state.user);

   return useQuery({
      queryKey: ['events', 'organizer', user?.id],

      queryFn: () => getMyEvents(user!.id),

      enabled: !!user?.id,
   });
}
