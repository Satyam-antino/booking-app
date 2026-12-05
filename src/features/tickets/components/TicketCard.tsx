import { useMemo, useState } from 'react';
import { Alert, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Ticket } from '../../../database/ticket-storage.service';

interface Props {
   ticket: Ticket;
   onCancel: () => void;
}

export default function TicketCard({ ticket, onCancel }: Props) {
   const [flipped, setFlipped] = useState(false);
   const rotation = useSharedValue(0);

   const panResponder = useMemo(
      () =>
         PanResponder.create({
            onMoveShouldSetPanResponder: (_, gesture) => ticket.status === 'confirmed' && gesture.dx < -10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),

            onPanResponderRelease: (_, gesture) => {
               if (gesture.dx < -100) {
                  Alert.alert('Cancel Ticket', 'Are you sure you want to cancel this ticket?', [
                     { text: 'Keep Ticket', style: 'cancel' },
                     {
                        text: 'Yes, Cancel',
                        style: 'destructive',
                        onPress: onCancel,
                     },
                  ]);
               }
            },
         }),
      [ticket.status, onCancel],
   );

   const frontStyle = useAnimatedStyle(() => ({
      transform: [{ perspective: 1000 }, { rotateY: `${rotation.value}deg` }],
      opacity: interpolate(rotation.value, [0, 90, 180], [1, 0, 0]),
   }));

   const backStyle = useAnimatedStyle(() => ({
      transform: [{ perspective: 1000 }, { rotateY: `${rotation.value + 180}deg` }],
      opacity: interpolate(rotation.value, [0, 90, 180], [0, 0, 1]),
   }));

   const handleFlip = () => {
      const nextFlipped = !flipped;
      setFlipped(nextFlipped);

      rotation.value = withTiming(nextFlipped ? 180 : 0, {
         duration: 500,
      });
   };

   return (
      <View style={styles.container} {...panResponder.panHandlers}>
         <Pressable onPress={handleFlip} style={styles.container}>
            <Animated.View style={[styles.card, styles.front, frontStyle]}>
               <Text style={styles.heading}>{ticket.eventTitle}</Text>
               <Text>{ticket.venue}</Text>
               <Text>{new Date(ticket.eventDate).toLocaleString()}</Text>
               <Text>Seats: {ticket.seats}</Text>
               <Text>Status: {ticket.status}</Text>
               <Text style={styles.hint}>Tap to flip | Swipe left to cancel</Text>
            </Animated.View>

            <Animated.View style={[styles.card, styles.back, backStyle]}>
               <Text style={styles.heading}>Ticket Details</Text>
               <Text>Booking ID: {ticket.bookingId}</Text>
               <Text>Attendee ID: {ticket.attendeeId}</Text>
               <Text>Status: {ticket.status}</Text>
               <Text>Booked: {new Date(ticket.bookedAt).toLocaleDateString()}</Text>
               <Text style={styles.hint}>Tap to go back</Text>
            </Animated.View>
         </Pressable>
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      height: 190,
      marginVertical: 10,
   },
   card: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: 14,
      padding: 18,
      justifyContent: 'center',
      backfaceVisibility: 'hidden',
   },
   front: {
      backgroundColor: '#E8F1FF',
   },
   back: {
      backgroundColor: '#D9F5E5',
   },
   heading: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
   },
   hint: {
      marginTop: 12,
      fontSize: 12,
      color: '#555',
   },
});
