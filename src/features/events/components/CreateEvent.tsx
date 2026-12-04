import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '../../../store/auth.store';
import { useCreateEvent } from '../hooks/useCreateEvent';

import { EventFormData, eventSchema } from '../utils/events.schema';

export default function CreateEvent() {
   const user = useAuthStore((state) => state.user);

   const createEventMutation = useCreateEvent();
   const [selectedDate, setSelectedDate] = useState(new Date());
   const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
   const [coverImage, setCoverImage] = useState<string | null>(null);
   const {
      control,
      handleSubmit,
      formState: { errors },
   } = useForm<EventFormData>({
      resolver: zodResolver(eventSchema),
      defaultValues: {
         title: '',
         description: '',
         date: '',
         venue: '',
         totalSeats: 1,
      },
   });

   const pickImage = async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
         mediaTypes: ['images'],
         allowsEditing: true,
         aspect: [16, 9],
         quality: 0.8,
      });

      if (!result.canceled) {
         setCoverImage(result.assets[0].uri);
      }
   };

   const takePhoto = async () => {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
         Alert.alert('Permission required', 'Camera permission is required to take a photo.');
         return;
      }

      const result = await ImagePicker.launchCameraAsync({
         mediaTypes: ['images'],
         allowsEditing: true,
         aspect: [16, 9],
         quality: 0.8,
      });

      if (!result.canceled) {
         setCoverImage(result.assets[0].uri);
      }
   };

   const onSubmit = (data: EventFormData) => {
      const eventData = {
         ...data,
         coverImage,
         availableSeats: data.totalSeats,
         organizerId: user?.id!,
         createdAt: new Date().toISOString(),
         status: 'active' as const,
      };

      console.log('Event Data:', eventData);
      createEventMutation.mutate(eventData, {
         onSuccess: () => {
            Alert.alert('Success', 'Event created successfully!');
         },
         onError: () => {
            Alert.alert('Error', 'Failed to create event');
         },
      });
   };

   return (
      <ScrollView contentContainerStyle={styles.container}>
         <Text style={styles.heading}>Create Event</Text>

         <Text style={styles.label}>Event Title</Text>

         <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
               <TextInput style={styles.input} placeholder="Enter event title" value={value} onChangeText={onChange} />
            )}
         />
         {errors.title && <Text style={styles.error}>{errors.title.message}</Text>}

         <Text style={styles.label}>Description</Text>

         <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
               <TextInput style={[styles.input, styles.multiline]} placeholder="Enter event description" multiline value={value} onChangeText={onChange} />
            )}
         />
         {errors.description && <Text style={styles.error}>{errors.description.message}</Text>}

         <Text style={styles.label}>Event Date & Time</Text>

         <Controller
            control={control}
            name="date"
            render={({ field: { onChange, value } }) => (
               <View>
                  <Pressable style={styles.input} onPress={() => setPickerMode('date')}>
                     <Text>{value ? new Date(value).toLocaleDateString() : 'Select event date'}</Text>
                  </Pressable>

                  <Pressable style={[styles.input, { marginTop: 10 }]} onPress={() => setPickerMode('time')}>
                     <Text>
                        {value
                           ? new Date(value).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                             })
                           : 'Select event time'}
                     </Text>
                  </Pressable>

                  {pickerMode && (
                     <DateTimePicker
                        value={selectedDate}
                        mode={pickerMode}
                        minimumDate={pickerMode === 'date' ? new Date() : undefined}
                        onChange={(event, pickedDate) => {
                           setPickerMode(null);

                           if (event.type !== 'set' || !pickedDate) {
                              return;
                           }

                           const updatedDate = new Date(selectedDate);

                           if (pickerMode === 'date') {
                              updatedDate.setFullYear(pickedDate.getFullYear(), pickedDate.getMonth(), pickedDate.getDate());
                           } else {
                              updatedDate.setHours(pickedDate.getHours(), pickedDate.getMinutes(), 0, 0);
                           }

                           setSelectedDate(updatedDate);
                           onChange(updatedDate.toISOString());
                        }}
                     />
                  )}
               </View>
            )}
         />

         {errors.date && <Text style={styles.error}>{errors.date.message}</Text>}

         <Text style={styles.label}>Venue</Text>

         <Controller
            control={control}
            name="venue"
            render={({ field: { onChange, value } }) => (
               <TextInput style={styles.input} placeholder="Enter event venue" value={value} onChangeText={onChange} />
            )}
         />
         {errors.venue && <Text style={styles.error}>{errors.venue.message}</Text>}

         <Text style={styles.label}>Cover Image</Text>

         <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable style={styles.button} onPress={pickImage}>
               <Text style={styles.buttonText}>Choose from Gallery</Text>
            </Pressable>

            <Pressable style={styles.button} onPress={takePhoto}>
               <Text style={styles.buttonText}>Take Photo</Text>
            </Pressable>
         </View>

         {coverImage && (
            <Image
               source={{ uri: coverImage }}
               style={{
                  width: '100%',
                  height: 180,
                  borderRadius: 10,
                  marginTop: 15,
               }}
               resizeMode="cover"
            />
         )}

         <Text style={styles.label}>Total Seats</Text>

         <Controller
            control={control}
            name="totalSeats"
            render={({ field: { onChange, value } }) => (
               <TextInput
                  style={styles.input}
                  placeholder="Enter total seats"
                  keyboardType="number-pad"
                  value={String(value)}
                  onChangeText={(text) => {
                     onChange(text === '' ? undefined : Number(text));
                  }}
               />
            )}
         />
         {errors.totalSeats && <Text style={styles.error}>{errors.totalSeats.message}</Text>}

         <Pressable style={styles.button} onPress={handleSubmit(onSubmit)}>
            <Text style={styles.buttonText}>Create Event</Text>
         </Pressable>
      </ScrollView>
   );
}

const styles = StyleSheet.create({
   container: {
      padding: 20,
      paddingBottom: 40,
   },
   heading: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
   },
   label: {
      fontSize: 15,
      fontWeight: '600',
      marginBottom: 7,
      marginTop: 15,
   },
   input: {
      borderWidth: 1,
      borderColor: '#D1D5DB',
      borderRadius: 8,
      padding: 12,
      fontSize: 15,
   },
   multiline: {
      height: 100,
      textAlignVertical: 'top',
   },
   error: {
      color: 'red',
      fontSize: 12,
      marginTop: 5,
   },
   button: {
      backgroundColor: '#2563EB',
      padding: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 25,
   },
   buttonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 16,
   },
});
