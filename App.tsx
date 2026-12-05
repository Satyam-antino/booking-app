// import { NavigationContainer } from "@react-navigation/native";

// import RootNavigator from "./src/app/navigation/RootNavigation";
// import AppProviders from "./src/app/providers/AppProvider";

// export default function App() {
//   return (
//     <AppProviders>
//       <NavigationContainer>
//         <RootNavigator />
//       </NavigationContainer>
//     </AppProviders>
//   );
// }

import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/app/navigation/RootNavigation';
import AppProviders from './src/app/providers/AppProvider';
import OfflineBanner from './src/components/Offline';

export default function App() {
   return (
      <AppProviders>
         <NavigationContainer>
            <OfflineBanner />
            <RootNavigator />
         </NavigationContainer>
      </AppProviders>
   );
}
