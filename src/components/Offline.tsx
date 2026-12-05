import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export default function OfflineBanner() {
   const { isOffline } = useNetworkStatus();

   if (!isOffline) return null;

   return (
      <SafeAreaView edges={['top']} style={styles.container}>
         <Text style={styles.text}>No internet connection. Some features may be unavailable.</Text>
      </SafeAreaView>
   );
}

const styles = StyleSheet.create({
   container: {
      backgroundColor: '#D32F2F',
      alignItems: 'center',
   },
   text: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '600',
      padding: 10,
   },
});
