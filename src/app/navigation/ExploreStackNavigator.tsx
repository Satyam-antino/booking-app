import { createNativeStackNavigator } from '@react-navigation/native-stack';

import EventDetails from '../../features/events/components/EventDetails';
import ExploreEvents from '../../features/events/components/ExploreEvents';

export type AttendeeStackParamList = {
   ExploreEvents: undefined;

   EventDetails: {
      eventId: string;
   };
};

export type AttendeeTabParamList = {
   Explore: undefined;
   'My Tickets': undefined;
};
const Stack = createNativeStackNavigator<AttendeeStackParamList>();

export default function ExploreStackNavigator() {
   return (
      <Stack.Navigator>
         <Stack.Screen name="ExploreEvents" component={ExploreEvents} options={{ title: 'Explore Events' }} />

         <Stack.Screen name="EventDetails" component={EventDetails} options={{ title: 'Event Details' }} />
      </Stack.Navigator>
   );
}
