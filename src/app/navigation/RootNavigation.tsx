import LoginScreen from '@/features/auth/components/Login';
import { useRestoreSession } from '@/features/auth/hooks/userRestoreSession';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import AttendeeTabNavigator from './AttendeeTabNavigator';
import OrganizerTabNavigator from './OrganizerTabNavigator';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
   useRestoreSession();

   const { isAuthenticated, user, isLoading } = useAuthStore((state) => state);

   if (isLoading) {
      return (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" />
            <Text style={{ marginTop: 10 }}>Checking session...</Text>
         </View>
      );
   }

   return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
         {!isAuthenticated || !user ? (
            <Stack.Screen name="Login" component={LoginScreen} />
         ) : user.role === 'organizer' ? (
            <Stack.Screen name="Organizer" component={OrganizerTabNavigator} />
         ) : (
            <Stack.Screen name="Attendee" component={AttendeeTabNavigator} />
         )}
      </Stack.Navigator>
   );
}
