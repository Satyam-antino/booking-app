import { useQuery } from '@tanstack/react-query';

import { getTickets } from '../../../database/ticket-storage.service';
import { useAuthStore } from '../../../store/auth.store';

export function useLocalTickets() {
   const user = useAuthStore((state) => state.user);

   return useQuery({
      queryKey: ['local-tickets', user?.id],
      queryFn: () => getTickets(user!.id),
      enabled: !!user?.id,
   });
}
