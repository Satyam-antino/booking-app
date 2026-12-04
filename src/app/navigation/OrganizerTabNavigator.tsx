import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LogOut from '@/features/auth/components/Logout';
import CreateEvent from '../../features/events/components/CreateEvent';
import MyEvents from '../../features/events/components/MyEvents';
const Tab = createBottomTabNavigator();

export default function OrganizerTabNavigator() {
   return (
      <Tab.Navigator
         screenOptions={{
            headerShown: true,
            tabBarActiveTintColor: '#2563EB',
            tabBarInactiveTintColor: '#9CA3AF',
         }}
      >
         <Tab.Screen name="My Events" component={MyEvents} />
         <Tab.Screen name="Create" component={CreateEvent} />
         <Tab.Screen name="Settings" component={LogOut} />
      </Tab.Navigator>
   );
}
