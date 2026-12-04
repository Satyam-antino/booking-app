import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { AttendeeStackParamList } from '../../../app/navigation/ExploreStackNavigator';
import { useEvents } from '../hooks/useEvents';
export default function ExploreEvents() {
   const [searchQuery, setSearchQuery] = useState('');
   const [selectedDate, setSelectedDate] = useState<Date | null>(null);
   const [showDatePicker, setShowDatePicker] = useState(false);
   const { data, isLoading, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage, error } = useEvents();

   const events = data?.pages.flatMap((page) => page) ?? [];
   const navigation = useNavigation<NativeStackNavigationProp<AttendeeStackParamList>>();

   const filteredEvents = (events ?? []).filter((event) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch = event.title.toLowerCase().includes(query) || event.venue.toLowerCase().includes(query);

      const eventDate = new Date(event.date);

      const matchesDate =
         !selectedDate ||
         (eventDate.getFullYear() === selectedDate.getFullYear() &&
            eventDate.getMonth() === selectedDate.getMonth() &&
            eventDate.getDate() === selectedDate.getDate());

      return matchesSearch && matchesDate;
   });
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
            <Text>Failed to load events.</Text>
            <Text>{error.message}</Text>
         </View>
      );
   }

   if (!events || events.length === 0) {
      return (
         <View style={styles.center}>
            <Text>No events available right now.</Text>
         </View>
      );
   }

   return (
      <View>
         <TextInput
            placeholder="Search events by title or venue..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
               marginHorizontal: 16,
               marginTop: 12,
               marginBottom: 12,
               padding: 12,
               borderWidth: 1,
               borderColor: '#D1D5DB',
               borderRadius: 8,
               backgroundColor: '#FFFFFF',
            }}
         />
         <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 16 }}>
            <Pressable
               onPress={() => setShowDatePicker(true)}
               style={{
                  padding: 12,
                  borderWidth: 1,
                  borderColor: '#D1D5DB',
                  borderRadius: 8,
                  flex: 1,
               }}
            >
               <Text>{selectedDate ? selectedDate.toLocaleDateString() : 'Filter by date'}</Text>
            </Pressable>

            {selectedDate && (
               <Pressable onPress={() => setSelectedDate(null)} style={{ marginLeft: 12 }}>
                  <Text style={{ color: 'red' }}>Clear</Text>
               </Pressable>
            )}
         </View>

         {showDatePicker && (
            <DateTimePicker
               value={selectedDate ?? new Date()}
               mode="date"
               display="default"
               minimumDate={new Date()}
               onChange={(_event, date) => {
                  setShowDatePicker(false);

                  if (date) {
                     setSelectedDate(date);
                  }
               }}
            />
         )}
         <FlatList
            data={filteredEvents}
            keyExtractor={(item) => item.id}
            refreshing={isRefetching}
            onRefresh={refetch}
            onEndReached={() => {
               if (hasNextPage && !isFetchingNextPage) {
                  fetchNextPage();
               }
            }}
            onEndReachedThreshold={0.5}
            ListFooterComponent={isFetchingNextPage ? <ActivityIndicator size="small" /> : null}
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24 }}>No matching events found.</Text>}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
               <Pressable
                  style={styles.card}
                  onPress={() =>
                     navigation.navigate('EventDetails', {
                        eventId: item.id,
                     })
                  }
               >
                  {item.coverImage && <Image source={{ uri: item.coverImage }} style={styles.image} resizeMode="cover" />}

                  <Text style={styles.title}>{item.title}</Text>

                  <Text numberOfLines={2}>{item.description}</Text>

                  <Text>Venue: {item.venue}</Text>

                  <Text>Date: {new Date(item.date).toLocaleString()}</Text>

                  <Text>Available Seats: {item.availableSeats}</Text>

                  <Text style={styles.viewDetails}>View Details →</Text>
               </Pressable>
            )}
         />
      </View>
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
   viewDetails: {
      color: '#2563EB',
      fontWeight: '600',
      marginTop: 8,
   },
});
