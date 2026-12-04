import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '../../../store/auth.store';
import { login } from '../services/auth.service';
import { saveToken } from '../services/token-storage.service';

import type { LoginCredentials } from '../types/auth.types';

export function useLogin() {
   const { setUser } = useAuthStore((state) => state);

   return useMutation({
      mutationFn: async (credentials: LoginCredentials) => {
         const response = await login(credentials);
         await saveToken(response.token);
         return response.user;
      },

      onSuccess: (user) => {
         setUser(user);
      },
   });
}
