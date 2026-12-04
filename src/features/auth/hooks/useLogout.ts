import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../../../store/auth.store';
import { logOut } from '../services/auth.service';

export function useLogout() {
   const queryClient = useQueryClient();

   const logoutFromStore = useAuthStore((state) => state.logout);

   return useMutation({
      mutationFn: async () => {
         await logOut();
      },

      onSuccess: () => {
         queryClient.clear();
         logoutFromStore();
      },
   });
}
