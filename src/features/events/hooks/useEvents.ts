import { useInfiniteQuery } from '@tanstack/react-query';
import { getEvents } from '../services/event.service';

const PAGE_SIZE = 10;

export function useEvents() {
   return useInfiniteQuery({
      queryKey: ['events', 'explore'],

      queryFn: async ({ pageParam }) => {
         const result = await getEvents(pageParam, PAGE_SIZE);
         return result;
      },

      initialPageParam: 1,

      getNextPageParam: (lastPage, allPages) => {
         if (!lastPage || lastPage.length < PAGE_SIZE) {
            return undefined;
         }

         return allPages.length + 1;
      },
   });
}
