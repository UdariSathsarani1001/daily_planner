import React, { useCallback } from 'react';
import {
    StyleSheet,
    View,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import ThemedView from '../../components/ThemedView';
import ThemedText from '../../components/ThemedText';
import ThemedCard from '../../components/ThemedCard';
import useTodoLists from '../../hooks/useTodoLists';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { formatDateDisplay } from '../../utils/dateHelpers';

const AllListsScreen = () => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const { allLists, fetchAllLists, loading } = useTodoLists();

    const handleRefresh = useCallback(() => {
        fetchAllLists();
    }, [fetchAllLists]);

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <Ionicons name="list-outline" size={56} color={theme.iconColor} style={{ opacity: 0.3 }} />
            <ThemedText style={styles.emptyTitle}>No lists yet</ThemedText>
            <ThemedText style={styles.emptySubtitle}>
                Tap the + button to create your first list
            </ThemedText>
        </View>
    );

    const renderItem = ({ item }) => {
        const repeatLabel =
            Array.isArray(item.repeatDays) && item.repeatDays.length > 0
                ? item.repeatDays.join(', ')
                : null;

        return (
            <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push(`/todo/${item.$id}`)}
            >
                <ThemedCard style={styles.card}>
                    <View style={styles.cardTop}>
                        <ThemedText style={styles.cardTitle} numberOfLines={1}>
                            {item.title}
                        </ThemedText>
                        <Ionicons name="chevron-forward" size={16} color={theme.iconColor} style={{ opacity: 0.4 }} />
                    </View>

                    <View style={styles.cardMeta}>
                        <View style={styles.metaChip}>
                            <Ionicons name="calendar-outline" size={12} color={theme.iconColor} />
                            <ThemedText style={styles.metaText}>
                                {formatDateDisplay(item.date)}
                            </ThemedText>
                        </View>
                        {repeatLabel && (
                            <View style={styles.metaChip}>
                                <Ionicons name="repeat-outline" size={12} color={Colors.primary} />
                                <ThemedText style={[styles.metaText, { color: Colors.primary }]}>
                                    {repeatLabel}
                                </ThemedText>
                            </View>
                        )}
                    </View>
                </ThemedCard>
            </TouchableOpacity>
        );
    };

    return (
        <ThemedView style={styles.container} safe>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <ThemedText title style={styles.screenTitle}>All Lists</ThemedText>
                    <ThemedText style={styles.screenSubtitle}>
                        {allLists.length} list{allLists.length !== 1 ? 's' : ''} total
                    </ThemedText>
                </View>
                <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: Colors.primary }]}
                    onPress={() => router.push('/create')}
                >
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={allLists}
                keyExtractor={(item) => item.$id}
                renderItem={renderItem}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={handleRefresh}
                        tintColor={Colors.primary}
                        colors={[Colors.primary]}
                    />
                }
            />
        </ThemedView>
    );
};

export default AllListsScreen;

const styles = StyleSheet.create({
    container: { flex: 1 },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 20,
    },
    screenTitle: {
        fontSize: 26,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    screenSubtitle: {
        fontSize: 13,
        opacity: 0.45,
        marginTop: 2,
    },
    addBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 5,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 32,
        flexGrow: 1,
    },

    card: {
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
        marginRight: 8,
    },
    cardMeta: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    metaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        opacity: 0.6,
    },

    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
        opacity: 0.6,
    },
    emptySubtitle: {
        fontSize: 14,
        opacity: 0.4,
        textAlign: 'center',
        paddingHorizontal: 32,
    },
});
