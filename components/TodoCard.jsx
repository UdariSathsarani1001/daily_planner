import React from 'react';
import { View, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import ThemedCard from './ThemedCard';
import ThemedText from './ThemedText';
import { Colors } from '../constants/Colors';
import { formatDateDisplay } from '../utils/dateHelpers';
import { Ionicons } from '@expo/vector-icons';

const TodoCard = ({ list, tasksForList = [], onPress }) => {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const total = tasksForList.length;
    const completed = tasksForList.filter((t) => t.isCompleted).length;
    const progress = total > 0 ? completed / total : 0;

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
            <ThemedCard style={styles.card}>
                {/* Left accent bar */}
                <View style={[styles.accentBar, { backgroundColor: Colors.primary }]} />

                <View style={styles.content}>
                    {/* Header Row */}
                    <View style={styles.headerRow}>
                        <ThemedText style={styles.title} numberOfLines={1}>
                            {list.title}
                        </ThemedText>
                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={theme.iconColor}
                        />
                    </View>

                    {/* Date */}
                    <ThemedText style={styles.dateText}>
                        {formatDateDisplay(list.date)}
                    </ThemedText>

                    {/* Progress */}
                    {total > 0 && (
                        <View style={styles.progressSection}>
                            <View style={[styles.progressBar, { backgroundColor: theme.uiBackground }]}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        {
                                            backgroundColor: Colors.primary,
                                            width: `${progress * 100}%`,
                                        },
                                    ]}
                                />
                            </View>
                            <ThemedText style={styles.progressText}>
                                {completed}/{total} tasks
                            </ThemedText>
                        </View>
                    )}

                    {total === 0 && (
                        <ThemedText style={styles.emptyTasksText}>No tasks yet</ThemedText>
                    )}
                </View>
            </ThemedCard>
        </TouchableOpacity>
    );
};

export default TodoCard;

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 0,
        flexDirection: 'row',
        borderRadius: 14,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    accentBar: {
        width: 5,
        borderRadius: 0,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
        marginRight: 8,
    },
    dateText: {
        fontSize: 12,
        marginTop: 4,
        opacity: 0.6,
    },
    progressSection: {
        marginTop: 12,
        gap: 6,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    progressText: {
        fontSize: 12,
        opacity: 0.6,
    },
    emptyTasksText: {
        fontSize: 12,
        marginTop: 8,
        opacity: 0.5,
        fontStyle: 'italic',
    },
});
