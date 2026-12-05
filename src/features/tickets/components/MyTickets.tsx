import { useQueries } from '@tanstack/react-query';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { getEventById } from '../../events/services/event.service';

import { useCancelBooking } from '../../bookings/hooks/useCancelBooking';

import { useLocalTickets } from '../hooks/useLocalTickets';
import TicketCard from './TicketCard';

export default function MyTickets() {
   //const { data: bookings, isLoading, isError, refetch, isRefetching } = useMyBookings();
   const { data: tickets, isLoading, isError, refetch } = useLocalTickets();

   const cancelBookingMutation = useCancelBooking();

   const uniqueEventIds = [...new Set((tickets ?? []).map((ticket) => ticket.eventId))];

   const eventQueries = useQueries({
      queries: uniqueEventIds.map((eventId) => ({
         queryKey: ['events', 'details', eventId],
         queryFn: () => getEventById(eventId),
         enabled: !!eventId,
      })),
   });

   const handleCancelBooking = (bookingId: string) => {
      console.log('Attempting to cancel booking with ID:', bookingId);
      Alert.alert('Cancel Booking', 'Are you sure you want to cancel this booking?', [
         {
            text: 'No',
            style: 'cancel',
         },
         {
            text: 'Yes, Cancel',
            style: 'destructive',
            onPress: () => {
               cancelBookingMutation.mutate(bookingId, {
                  onSuccess: () => {
                     Alert.alert('Cancelled', 'Your booking has been cancelled successfully.');
                  },
                  onError: (error) => {
                     Alert.alert('Error', error.message || 'Unable to cancel booking.');
                  },
               });
            },
         },
      ]);
   };

   if (isLoading) {
      return (
         <View
            style={{
               flex: 1,
               justifyContent: 'center',
               alignItems: 'center',
            }}
         >
            <ActivityIndicator size="large" />
            <Text style={{ marginTop: 12 }}>Loading your bookings...</Text>
         </View>
      );
   }

   // Error state
   if (isError) {
      return (
         <View
            style={{
               flex: 1,
               justifyContent: 'center',
               alignItems: 'center',
               padding: 20,
            }}
         >
            <Text>Failed to load your bookings.</Text>

            <Pressable
               onPress={() => refetch()}
               style={{
                  marginTop: 16,
                  padding: 12,
                  backgroundColor: '#2563EB',
                  borderRadius: 8,
               }}
            >
               <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>Try Again</Text>
            </Pressable>
         </View>
      );
   }

   if (!tickets?.length) {
      return (
         <View
            style={{
               flex: 1,
               justifyContent: 'center',
               alignItems: 'center',
            }}
         >
            <Text style={{ fontSize: 16 }}>You haven't booked any events yet.</Text>
         </View>
      );
   }

   return (
      <FlatList
         data={tickets}
         keyExtractor={(item) => item.id}
         contentContainerStyle={{ padding: 16 }}
         refreshing={false}
         onRefresh={refetch}
         // renderItem={({ item }) => {
         //    const eventQueryIndex = uniqueEventIds.indexOf(item.eventId);
         //    const eventQuery = eventQueries[eventQueryIndex];
         //    const event = eventQuery?.data;

         //    return (
         //       <View
         //          style={{
         //             padding: 16,
         //             marginBottom: 16,
         //             borderRadius: 12,
         //             backgroundColor: '#FFFFFF',
         //             borderWidth: 1,
         //             borderColor: '#E5E7EB',
         //          }}
         //       >
         //          {event?.coverImage && (
         //             <Image
         //                source={{ uri: event.coverImage }}
         //                style={{
         //                   width: '100%',
         //                   height: 170,
         //                   borderRadius: 8,
         //                   marginBottom: 12,
         //                }}
         //                resizeMode="cover"
         //             />
         //          )}

         //          {eventQuery?.isLoading ? (
         //             <ActivityIndicator />
         //          ) : event ? (
         //             <>
         //                <Text
         //                   style={{
         //                      fontSize: 18,
         //                      fontWeight: 'bold',
         //                   }}
         //                >
         //                   {event.title}
         //                </Text>

         //                <Text style={{ marginTop: 8 }}>Venue: {event.venue}</Text>

         //                <Text style={{ marginTop: 4 }}>Date: {new Date(event.date).toLocaleString()}</Text>
         //             </>
         //          ) : (
         //             <Text>Event details unavailable.</Text>
         //          )}

         //          <View
         //             style={{
         //                marginTop: 16,
         //                paddingTop: 12,
         //                borderTopWidth: 1,
         //                borderTopColor: '#E5E7EB',
         //             }}
         //          >
         //             <Text style={{ fontWeight: 'bold', fontSize: 16 }}>Booking #{item.id}</Text>

         //             <Text style={{ marginTop: 8 }}>Seats booked: {item.seats}</Text>

         //             <Text style={{ marginTop: 4 }}>Booked on: {new Date(item.bookedAt).toLocaleString()}</Text>

         //             <Text
         //                style={{
         //                   marginTop: 8,
         //                   fontWeight: 'bold',
         //                   color: item.status === 'confirmed' ? '#16A34A' : '#DC2626',
         //                }}
         //             >
         //                Status: {item.status.toUpperCase()}
         //             </Text>
         //          </View>

         //          {item.status === 'confirmed' && (
         //             <Pressable
         //                disabled={cancelBookingMutation.isPending}
         //                onPress={() => handleCancelBooking(item.id)}
         //                style={{
         //                   marginTop: 16,
         //                   padding: 12,
         //                   borderRadius: 8,
         //                   backgroundColor: '#DC2626',
         //                   alignItems: 'center',
         //                   opacity: cancelBookingMutation.isPending ? 0.5 : 1,
         //                }}
         //             >
         //                <Text
         //                   style={{
         //                      color: '#FFFFFF',
         //                      fontWeight: 'bold',
         //                   }}
         //                >
         //                   {cancelBookingMutation.isPending ? 'Cancelling...' : 'Cancel Booking'}
         //                </Text>
         //             </Pressable>
         //          )}
         //       </View>
         //    );
         // }}
         //renderItem={({ item }) => <TicketCard ticket={item} />}
         renderItem={({ item }) => (
            <TicketCard
               ticket={item}
               onCancel={() => {
                  cancelBookingMutation.mutate(String(item.bookingId));
               }}
            />
         )}
      />
   );
}
