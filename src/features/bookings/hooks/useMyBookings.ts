import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../../../store/auth.store';
import { getMyBookings } from '../services/booking.service';

export function useMyBookings() {
   const user = useAuthStore((state) => state.user);

   return useQuery({
      queryKey: ['bookings', user?.id],
      queryFn: () => getMyBookings(user!.id),
      enabled: !!user?.id,
   });
}
