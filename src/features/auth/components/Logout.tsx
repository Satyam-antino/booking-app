import { useLogout } from '@/features/auth/hooks/useLogout';
import { useAuthStore } from '@/store/auth.store';
import { Pressable, Text, View } from 'react-native';
export default function LogOut() {
   const user = useAuthStore((state) => state.user);

   const logoutMutation = useLogout();

   return (
      <View
         style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
         }}
      >
         <Text style={{ fontSize: 22, fontWeight: 'bold' }}>Welcome {user?.name}!</Text>

         <Text style={{ marginTop: 10 }}>Your role: {user?.role}</Text>

         <Pressable
            onPress={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            style={{
               backgroundColor: '#DC2626',
               padding: 14,
               borderRadius: 8,
               marginTop: 24,
            }}
         >
            <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>{logoutMutation.isPending ? 'Logging out...' : 'Logout'}</Text>
         </Pressable>
      </View>
   );
}
