import { ActivityIndicator, Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { sendEventCancellationNotification } from '../../../services/notifications/notification.service';
import { useCancelEvent } from '../hooks/useCancelEvent';
import { useMyEvents } from '../hooks/useMyEvents';

export default function MyEvents() {
   const { data: events, isLoading, isError, error, refetch, isRefetching } = useMyEvents();
   const cancelMutation = useCancelEvent();
   if (isLoading) {
      return (
         <View style={styles.center}>
            <ActivityIndicator size="large" />
            <Text>Loading events...</Text>
         </View>
      );
   }

   if (isError) {
      return (
         <View style={styles.center}>
            <Text>Failed to load events</Text>
            <Text>{error.message}</Text>
         </View>
      );
   }

   if (!events || events.length === 0) {
      return (
         <View style={styles.center}>
            <Text>No events created yet.</Text>
         </View>
      );
   }

   return (
      <FlatList
         data={events}
         keyExtractor={(item) => item.id}
         refreshing={isRefetching}
         onRefresh={refetch}
         contentContainerStyle={styles.list}
         renderItem={({ item }) => (
            <View style={styles.card}>
               {item.coverImage && <Image source={{ uri: item.coverImage }} style={styles.image} resizeMode="cover" />}

               <Text style={styles.title}>{item.title}</Text>

               <Text>{item.description}</Text>

               <Text>Venue: {item.venue}</Text>

               <Text>Date: {new Date(item.date).toLocaleString()}</Text>

               <Text>
                  Seats: {item.availableSeats}/{item.totalSeats}
               </Text>

               <Text>Status: {item.status}</Text>

               {item.status === 'active' && (
                  <Pressable
                     style={[styles.cancelButton, cancelMutation.isPending && styles.disabledButton]}
                     disabled={cancelMutation.isPending}
                     onPress={() => {
                        Alert.alert('Cancel Event', `Are you sure you want to cancel "${item.title}"?`, [
                           {
                              text: 'No',
                              style: 'cancel',
                           },
                           {
                              text: 'Yes, Cancel',
                              style: 'destructive',
                              onPress: async () => {
                                 cancelMutation.mutate(item);
                                 await sendEventCancellationNotification(item.id, item.title);
                              },
                           },
                        ]);
                     }}
                  >
                     <Text style={styles.cancelButtonText}>{cancelMutation.isPending ? 'Cancelling...' : 'Cancel Event'}</Text>
                  </Pressable>
               )}
            </View>
         )}
      ></FlatList>
   );
}

const styles = StyleSheet.create({
   center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
   },
   list: {
      padding: 16,
   },
   card: {
      backgroundColor: '#fff',
      padding: 16,
      marginBottom: 12,
      borderRadius: 10,
      gap: 8,
   },
   image: {
      width: '100%',
      height: 180,
      borderRadius: 8,
   },
   title: {
      fontSize: 18,
      fontWeight: 'bold',
   },
   cancelButton: {
      backgroundColor: '#DC2626',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
   },

   cancelButtonText: {
      color: '#FFFFFF',
      fontWeight: '600',
   },
   disabledButton: {
      opacity: 0.6,
   },
});
