import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LogOut from '@/features/auth/components/Logout';
import { useMyNotifications } from '../../features/notifications/hooks/useMyNotifications';
import MyTickets from '../../features/tickets/components/MyTickets';
import ExploreStackNavigator from './ExploreStackNavigator';

const Tab = createBottomTabNavigator();

export default function AttendeeTabNavigator() {
   useMyNotifications();
   return (
      <Tab.Navigator
         screenOptions={{
            headerShown: true,
            tabBarActiveTintColor: '#2563EB',
            tabBarInactiveTintColor: '#9CA3AF',
         }}
      >
         {/* <Tab.Screen name="Explore" component={ExploreEvents} /> */}

         <Tab.Screen name="My Tickets" component={MyTickets} />
         <Tab.Screen name="Settings" component={LogOut} />
         <Tab.Screen name="Explore" component={ExploreStackNavigator} options={{ headerShown: false }} />
      </Tab.Navigator>
   );
}
