import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormData } from '../utils/loginSchema';

export default function LoginScreen() {
   const loginMutation = useLogin();

   const {
      control,
      handleSubmit,
      formState: { errors },
   } = useForm<LoginFormData>({
      resolver: zodResolver(loginSchema),
      defaultValues: {
         email: '',
         password: '',
      },
   });

   const onSubmit = (data: LoginFormData) => {
      loginMutation.mutate(data);
   };

   const apiError = loginMutation.error ? 'Login failed. Please check your credentials.' : null;

   return (
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
         <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>Login to your Event Booking account</Text>

            <View style={styles.field}>
               <Text style={styles.label}>Email</Text>

               <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                     <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                     />
                  )}
               />

               {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}
            </View>

            <View style={styles.field}>
               <Text style={styles.label}>Password</Text>

               <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                     <TextInput
                        style={styles.input}
                        placeholder="Enter your password"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry
                        autoCapitalize="none"
                     />
                  )}
               />

               {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}
            </View>

            {apiError && <Text style={styles.error}>{apiError}</Text>}

            <Pressable
               style={[styles.button, loginMutation.isPending && styles.disabledButton]}
               onPress={handleSubmit(onSubmit)}
               disabled={loginMutation.isPending}
            >
               {loginMutation.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Login</Text>}
            </Pressable>

            <Text style={styles.testCredentials}>
               Organizer: organizer@test.com{'\n'}
               Attendee: attendee@test.com{'\n'}
               Password: 123456
            </Text>
         </ScrollView>
      </KeyboardAvoidingView>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      backgroundColor: '#FFFFFF',
   },
   content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
   },
   title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#111827',
      marginBottom: 8,
   },
   subtitle: {
      fontSize: 15,
      color: '#6B7280',
      marginBottom: 32,
   },
   field: {
      marginBottom: 20,
   },
   label: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 8,
      color: '#374151',
   },
   input: {
      height: 50,
      borderWidth: 1,
      borderColor: '#D1D5DB',
      borderRadius: 8,
      paddingHorizontal: 14,
      fontSize: 16,
      color: '#111827',
   },
   error: {
      color: '#DC2626',
      fontSize: 12,
      marginTop: 6,
   },
   button: {
      height: 50,
      backgroundColor: '#2563EB',
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 8,
   },
   disabledButton: {
      opacity: 0.6,
   },
   buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
   },
   testCredentials: {
      marginTop: 24,
      textAlign: 'center',
      lineHeight: 22,
      color: '#6B7280',
      fontSize: 12,
   },
});
