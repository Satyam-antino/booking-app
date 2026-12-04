import axios from 'axios';
import { useEffect } from 'react';

import { getCurrentUser } from '../services/auth.service';
import { getToken, removeToken } from '../services/token-storage.service';

import { useAuthStore } from '../../../store/auth.store';

export function useRestoreSession() {
   const setUser = useAuthStore((state) => state.setUser);
   const setLoading = useAuthStore((state) => state.setLoading);

   useEffect(() => {
      let isMounted = true;

      async function restoreSession() {
         try {
            const token = await getToken();
            if (!token) {
               return;
            }
            const user = await getCurrentUser(token);
            if (isMounted) {
               setUser(user);
            }
         } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
               await removeToken();
            }

            console.log('Session restoration failed:', error);
         } finally {
            if (isMounted) {
               setLoading(false);
            }
         }
      }

      restoreSession();

      return () => {
         isMounted = false;
      };
   }, [setUser, setLoading]);
}
