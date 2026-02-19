import React from 'react';
import { View, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import ThemedText from './ThemedText';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { formatTimeRange, formatTime } from '../utils/dateHelpers';

const TaskItem = ({ task, onToggle }) => {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const { isCompleted, title, time, startTime, endTime } = task;

    const timeDisplay =
        startTime || endTime
            ? formatTimeRange(startTime, endTime)
            : time
                ? formatTime(time)
                : null;

    return (
        <TouchableOpacity
            onPress={() => onToggle && onToggle(task)}
            activeOpacity={0.7}
            style={styles.container}
        >
            {/* Radio Button */}
            <View
                style={[
                    styles.radio,
                    {
                        borderColor: isCompleted ? Colors.primary : theme.iconColor,
                        backgroundColor: isCompleted ? Colors.primary : 'transparent',
                    },
                ]}
            >
                {isCompleted && (
                    <Ionicons name="checkmark" size={12} color="#fff" />
                )}
            </View>

            {/* Task Info */}
            <View style={styles.textContainer}>
                <ThemedText
                    style={[
                        styles.taskTitle,
                        isCompleted && { textDecorationLine: 'line-through', opacity: 0.5 },
                    ]}
                    numberOfLines={2}
                >
                    {title}
                </ThemedText>

                {timeDisplay && (
                    <View style={styles.infoChip}>
                        <Ionicons name="time-outline" size={11} color={theme.iconColor} />
                        <ThemedText style={styles.infoText}>{timeDisplay}</ThemedText>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default TaskItem;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 14,
    },
    radio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
        flexShrink: 0,
    },
    textContainer: {
        flex: 1,
        gap: 5,
    },
    taskTitle: {
        fontSize: 15,
        fontWeight: '500',
        lineHeight: 20,
    },
    infoChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    infoText: {
        fontSize: 12,
        opacity: 0.6,
    },
});
