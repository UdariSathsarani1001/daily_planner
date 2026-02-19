import React, { useEffect, useCallback } from 'react';
import {
    StyleSheet,
    FlatList,
    View,
    RefreshControl,
    useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import ThemedView from '../../components/ThemedView';
import ThemedText from '../../components/ThemedText';
import TodoCard from '../../components/TodoCard';
import ThemedLoader from '../../components/ThemedLoader';
import useTodoLists from '../../hooks/useTodoLists';
import useTasks from '../../hooks/useTasks';
import { Colors } from '../../constants/Colors';
import { getTodayDate, getTodayWeekday, formatDateDisplay } from '../../utils/dateHelpers';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const { todayLists, loading, fetchTodayLists, } = useTodoLists();
    const { tasksByList, fetchTasksByListId } = useTasks();

    const today = getTodayDate();
    const weekday = getTodayWeekday();

    // Fetch tasks for each list displayed
    useEffect(() => {
        todayLists.forEach((list) => {
            if (!tasksByList[list.$id]) {
                fetchTasksByListId(list.$id);
            }
        });
    }, [todayLists]);

    const onRefresh = useCallback(() => {
        fetchTodayLists();
    }, [fetchTodayLists]);

    const renderEmpty = () => (
        <View style={styles.emptyState}>
            <Ionicons name="sunny-outline" size={64} color={theme.iconColor} style={{ opacity: 0.4 }} />
            <ThemedText style={styles.emptyTitle}>Nothing scheduled today</ThemedText>
            <ThemedText style={styles.emptySubtitle}>
                Lists set to repeat on{' '}
                <ThemedText style={styles.accentText}>{weekday}</ThemedText>
                {' '}will appear here.{'\n'}
                Go to <ThemedText style={styles.accentText}>All Lists</ThemedText> to create or set repeat days.
            </ThemedText>
        </View>
    );

    return (
        <ThemedView style={styles.container} safe>
            {/* Header */}
            <View style={styles.header}>
                <ThemedText style={styles.headerDate}>
                    {weekday}, {formatDateDisplay(today)}
                </ThemedText>
                <ThemedText title style={styles.headerTitle}>Today's Plans</ThemedText>
            </View>

            {loading && todayLists.length === 0 ? (
                <ThemedLoader />
            ) : (
                <FlatList
                    data={todayLists}
                    keyExtractor={(item) => item.$id}
                    contentContainerStyle={[
                        styles.list,
                        todayLists.length === 0 && styles.listEmpty,
                    ]}
                    renderItem={({ item }) => (
                        <TodoCard
                            list={item}
                            tasksForList={tasksByList[item.$id] || []}
                            onPress={() => router.push(`/todo/${item.$id}`)}
                        />
                    )}
                    ListEmptyComponent={renderEmpty}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={onRefresh}
                            tintColor={Colors.primary}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </ThemedView>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 16,
    },
    headerDate: {
        fontSize: 13,
        opacity: 0.55,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    list: {
        paddingBottom: 32,
    },
    listEmpty: {
        flex: 1,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginTop: 12,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: 'center',
        opacity: 0.55,
        lineHeight: 20,
    },
    accentText: {
        color: Colors.primary,
        fontWeight: '700',
    },
});
