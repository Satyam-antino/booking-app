import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRoute, type RouteProp } from '@react-navigation/native';

import type { AttendeeStackParamList } from '../../../app/navigation/ExploreStackNavigator';

import { useState } from 'react';
import { useEventDetails } from '../hooks/useEventDetails';

import { useAuthStore } from '../../../store/auth.store';
import { useCreateBooking } from '../../bookings/hooks/useCreateBookings';

import { saveTicket } from '../../../database/ticket-storage.service';
import { scheduleEventReminder } from '../../../services/notifications/notification.service';

export default function EventDetails() {
   const handleBooking = () => {
      if (!event || !user) {
         Alert.alert('Error', 'Unable to process booking');
         return;
      }

      if (event.availableSeats < selectedSeats) {
         Alert.alert('Unavailable', 'Not enough seats available');
         return;
      }

      bookingMutation.mutate(
         {
            eventId: event.id,
            attendeeId: user.id,
            seats: selectedSeats,
            status: 'confirmed',
            bookedAt: new Date().toISOString(),
         },
         {
            onSuccess: async (booking) => {
               await saveTicket({
                  bookingId: String(booking.id),
                  eventId: String(event.id),
                  attendeeId: String(user.id),
                  eventTitle: event.title,
                  venue: event.venue,
                  eventDate: event.date,
                  seats: booking.seats,
                  status: 'confirmed',
                  bookedAt: booking.bookedAt,
               });

               Alert.alert('Booking Successful', 'Your ticket has been saved locally.');
               setSelectedSeats(1);
               const notificationId = await scheduleEventReminder(event.id, event.title, event.date);
               console.log('Reminder notification ID:', notificationId);
            },
            onError: (error) => {
               Alert.alert('Booking Failed', error.message || 'Please try again');
            },
         },
      );
   };
   const [selectedSeats, setSelectedSeats] = useState(1);

   const user = useAuthStore((state) => state.user);
   const bookingMutation = useCreateBooking();
   const route = useRoute<RouteProp<AttendeeStackParamList, 'EventDetails'>>();

   const { eventId } = route.params;

   const { data: event, isLoading, isError, error } = useEventDetails(eventId);

   if (isLoading) {
      return (
         <View style={styles.center}>
            <ActivityIndicator size="large" />
            <Text>Loading event details...</Text>
         </View>
      );
   }

   if (isError) {
      return (
         <View style={styles.center}>
            <Text>Failed to load event details.</Text>
            <Text>{error.message}</Text>
         </View>
      );
   }

   if (!event) {
      return (
         <View style={styles.center}>
            <Text>Event not found.</Text>
         </View>
      );
   }

   return (
      <ScrollView contentContainerStyle={styles.container}>
         {event.coverImage && <Image source={{ uri: event.coverImage }} style={styles.image} resizeMode="cover" />}

         <Text style={styles.title}>{event.title}</Text>

         <Text style={styles.description}>{event.description}</Text>

         <View style={styles.section}>
            <Text style={styles.label}>Date & Time</Text>
            <Text>{new Date(event.date).toLocaleString()}</Text>
         </View>

         <View style={styles.section}>
            <Text style={styles.label}>Venue</Text>
            <Text>{event.venue}</Text>
         </View>

         <View style={styles.section}>
            <Text style={styles.label}>Available Seats</Text>
            <Text>
               {event.availableSeats} / {event.totalSeats}
            </Text>
         </View>

         <View style={styles.section}>
            <Text style={styles.label}>Event Status</Text>
            <Text>{event.status}</Text>
         </View>
         {event.status === 'active' && event.availableSeats > 0 && (
            <View style={{ marginTop: 24 }}>
               <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Book Tickets</Text>

               <Text style={{ marginTop: 12 }}>Select number of seats</Text>

               <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                  {[1, 2, 3, 4].map((seats) => (
                     <Pressable
                        key={seats}
                        disabled={seats > event.availableSeats}
                        onPress={() => setSelectedSeats(seats)}
                        style={{
                           padding: 14,
                           borderRadius: 8,
                           backgroundColor: selectedSeats === seats ? '#2563EB' : '#E5E7EB',
                           opacity: seats > event.availableSeats ? 0.4 : 1,
                        }}
                     >
                        <Text
                           style={{
                              color: selectedSeats === seats ? '#FFFFFF' : '#111827',
                              fontWeight: 'bold',
                           }}
                        >
                           {seats}
                        </Text>
                     </Pressable>
                  ))}
               </View>

               <Pressable
                  disabled={bookingMutation.isPending}
                  onPress={handleBooking}
                  style={{
                     marginTop: 20,
                     padding: 16,
                     borderRadius: 8,
                     backgroundColor: '#2563EB',
                     alignItems: 'center',
                     opacity: bookingMutation.isPending ? 0.5 : 1,
                  }}
               >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>{bookingMutation.isPending ? 'Booking...' : 'Confirm Booking'}</Text>
               </Pressable>
            </View>
         )}
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
   },
   container: {
      padding: 16,
      gap: 16,
   },
   image: {
      width: '100%',
      height: 220,
      borderRadius: 12,
   },
   title: {
      fontSize: 24,
      fontWeight: 'bold',
   },
   description: {
      fontSize: 16,
      lineHeight: 24,
   },
   section: {
      gap: 6,
      paddingVertical: 8,
   },
   label: {
      fontWeight: 'bold',
      fontSize: 15,
   },
});
