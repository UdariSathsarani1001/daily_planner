import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from '../contexts/UserContext';

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <UserProvider>
                <StatusBar style="auto" />
                <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
            </UserProvider>
        </SafeAreaProvider>
    );
}
