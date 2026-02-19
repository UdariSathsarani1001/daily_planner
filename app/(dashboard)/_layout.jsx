import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import UserOnly from '../../components/auth/UserOnly';
import { Colors } from '../../constants/Colors';
import { TodoListProvider } from '../../contexts/TodoListContext';
import { TaskProvider } from '../../contexts/TaskContext';

export default function DashboardLayout() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    return (
        <UserOnly>
            <TodoListProvider>
                <TaskProvider>
                    <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
                    <Tabs
                        screenOptions={{
                            headerShown: false,
                            tabBarStyle: {
                                backgroundColor: theme.navBackground,
                                borderTopWidth: 0,
                                elevation: 0,
                                shadowOpacity: 0,
                                height: 60,
                                paddingBottom: 8,
                            },
                            tabBarActiveTintColor: Colors.primary,
                            tabBarInactiveTintColor: theme.iconColor,
                            tabBarLabelStyle: {
                                fontSize: 11,
                                fontWeight: '600',
                            },
                        }}
                    >
                        {/* Tab 1: Home — today's scheduled lists */}
                        <Tabs.Screen
                            name="index"
                            options={{
                                title: 'Today',
                                tabBarIcon: ({ color, size }) => (
                                    <Ionicons name="today-outline" size={size} color={color} />
                                ),
                            }}
                        />

                        {/* Tab 2: All Lists */}
                        <Tabs.Screen
                            name="lists"
                            options={{
                                title: 'All Lists',
                                tabBarIcon: ({ color, size }) => (
                                    <Ionicons name="list-outline" size={size} color={color} />
                                ),
                            }}
                        />

                        {/* Tab 3: Profile */}
                        <Tabs.Screen
                            name="profile"
                            options={{
                                title: 'Profile',
                                tabBarIcon: ({ color, size }) => (
                                    <Ionicons name="person-outline" size={size} color={color} />
                                ),
                            }}
                        />

                        {/* Hidden routes — not shown in tab bar */}
                        <Tabs.Screen name="create" options={{ href: null }} />
                        <Tabs.Screen name="todo/[id]" options={{ href: null }} />
                    </Tabs>
                </TaskProvider>
            </TodoListProvider>
        </UserOnly>
    );
}
