import React, { useEffect, useState, useCallback } from 'react';
import {
    StyleSheet,
    View,
    FlatList,
    ActivityIndicator,
    useColorScheme,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ThemedView from '../../../components/ThemedView';
import ThemedText from '../../../components/ThemedText';
import TaskItem from '../../../components/TaskItem';
import ThemedCard from '../../../components/ThemedCard';
import useTasks from '../../../hooks/useTasks';
import useTodoLists from '../../../hooks/useTodoLists';
import { Colors } from '../../../constants/Colors';
import { formatDateDisplay } from '../../../utils/dateHelpers';
import { Ionicons } from '@expo/vector-icons';
import { databases } from '../../../lib/appwrite';

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
const LIST_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID_LIST;

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TodoDetailsScreen = () => {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme] ?? Colors.light;

    const { todayLists, deleteTodoList, fetchTodayLists } = useTodoLists();
    const {
        tasksByList, loadingTasks,
        fetchTasksByListId, updateTaskCompletion,
        createTask, deleteTask,
    } = useTasks();

    const list = todayLists.find((l) => l.$id === id);
    const tasks = tasksByList[id] || [];

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.isCompleted).length;
    const progress = totalTasks > 0 ? completedTasks / totalTasks : 0;

    // ── Edit modal state ──────────────────────────────────────────────────────
    const [editVisible, setEditVisible] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editRepeatDays, setEditRepeatDays] = useState([]);

    // tasks to delete (collected IDs)
    const [tasksToDelete, setTasksToDelete] = useState([]);
    // new tasks to add
    const [newTasks, setNewTasks] = useState([]); // [{ tempId, title }]
    const [newTaskInput, setNewTaskInput] = useState('');

    const [saving, setSaving] = useState(false);

    const openEdit = () => {
        setEditTitle(list?.title ?? '');
        setEditRepeatDays(Array.isArray(list?.repeatDays) ? [...list.repeatDays] : []);
        setTasksToDelete([]);
        setNewTasks([]);
        setNewTaskInput('');
        setEditVisible(true);
    };

    const closeEdit = () => setEditVisible(false);

    const toggleDay = (day) =>
        setEditRepeatDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
        );

    const markTaskForDelete = (taskId) =>
        setTasksToDelete((prev) =>
            prev.includes(taskId) ? prev.filter((i) => i !== taskId) : [...prev, taskId]
        );

    const addNewTask = () => {
        const trimmed = newTaskInput.trim();
        if (!trimmed) return;
        setNewTasks((prev) => [...prev, { tempId: Date.now().toString(), title: trimmed }]);
        setNewTaskInput('');
    };

    const removeNewTask = (tempId) =>
        setNewTasks((prev) => prev.filter((t) => t.tempId !== tempId));

    const handleSaveEdit = async () => {
        if (!editTitle.trim()) {
            Alert.alert('Missing Title', 'List title cannot be empty.');
            return;
        }
        setSaving(true);
        try {
            // 1. Update list metadata
            await databases.updateDocument(DATABASE_ID, LIST_COLLECTION_ID, id, {
                title: editTitle.trim(),
                repeatDays: editRepeatDays,
            });

            // 2. Delete marked tasks
            await Promise.all(tasksToDelete.map((taskId) => deleteTask(id, taskId)));

            // 3. Create new tasks
            await Promise.all(
                newTasks.map((t) => createTask(id, { title: t.title }))
            );

            // 4. Refresh data
            await Promise.all([fetchTodayLists(), fetchTasksByListId(id)]);
            closeEdit();
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to save changes.');
            console.error('Save edit error:', err);
        } finally {
            setSaving(false);
        }
    };

    // ── Delete list ───────────────────────────────────────────────────────────
    const handleDelete = () => {
        Alert.alert(
            'Delete List',
            `Delete "${list?.title}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteTodoList(id);
                            router.back();
                        } catch (err) {
                            Alert.alert('Error', err.message || 'Failed to delete list.');
                        }
                    },
                },
            ]
        );
    };

    useEffect(() => {
        if (id) fetchTasksByListId(id);
    }, [id]);

    const handleToggle = useCallback(
        async (task) => {
            try {
                await updateTaskCompletion(id, task.$id, !task.isCompleted);
            } catch (error) {
                console.error('Failed to update task:', error);
            }
        },
        [id, updateTaskCompletion]
    );

    const renderSeparator = () => (
        <View style={[styles.separator, { backgroundColor: theme.uiBackground }]} />
    );

    const renderEmpty = () => (
        <View style={styles.emptyTasks}>
            <Ionicons name="checkmark-done-outline" size={40} color={theme.iconColor} style={{ opacity: 0.35 }} />
            <ThemedText style={styles.emptyText}>No tasks in this list</ThemedText>
        </View>
    );

    // visible tasks in the edit modal (excluding ones marked for deletion)
    const visibleTasks = tasks.filter((t) => !tasksToDelete.includes(t.$id));

    return (
        <ThemedView style={styles.container} safe>

            {/* ── Header ──────────────────────────────────────────────────── */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={theme.title} />
                </TouchableOpacity>

                <View style={styles.headerTextGroup}>
                    <ThemedText title style={styles.title} numberOfLines={2}>
                        {list?.title ?? 'Loading…'}
                    </ThemedText>
                    {list?.date && (
                        <ThemedText style={styles.subtitle}>
                            {formatDateDisplay(list.date)}
                        </ThemedText>
                    )}
                </View>

                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={openEdit} style={styles.actionBtn}>
                        <Ionicons name="pencil-outline" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDelete} style={styles.actionBtn}>
                        <Ionicons name="trash-outline" size={20} color={Colors.warning} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* ── Progress Card ────────────────────────────────────────────── */}
            {totalTasks > 0 && (
                <ThemedCard style={styles.progressCard}>
                    <View style={styles.progressHeader}>
                        <ThemedText style={styles.progressLabel}>Progress</ThemedText>
                        <ThemedText style={[styles.progressCount, { color: Colors.primary }]}>
                            {completedTasks}/{totalTasks}
                        </ThemedText>
                    </View>
                    <View style={[styles.progressBarBg, { backgroundColor: theme.background }]}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { backgroundColor: Colors.primary, width: `${progress * 100}%` },
                            ]}
                        />
                    </View>
                    <ThemedText style={styles.progressHint}>
                        {completedTasks === totalTasks
                            ? '🎉 All done!'
                            : `${totalTasks - completedTasks} task${totalTasks - completedTasks !== 1 ? 's' : ''} remaining`}
                    </ThemedText>
                </ThemedCard>
            )}

            {/* ── Task List ────────────────────────────────────────────────── */}
            {loadingTasks && tasks.length === 0 ? (
                <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 40 }} />
            ) : (
                <ThemedCard style={styles.tasksCard}>
                    <FlatList
                        data={tasks}
                        keyExtractor={(item) => item.$id}
                        renderItem={({ item }) => (
                            <TaskItem task={item} onToggle={handleToggle} />
                        )}
                        ItemSeparatorComponent={renderSeparator}
                        ListEmptyComponent={renderEmpty}
                        scrollEnabled={false}
                    />
                </ThemedCard>
            )}

            {/* ── Edit Modal ───────────────────────────────────────────────── */}
            <Modal
                visible={editVisible}
                animationType="slide"
                transparent
                onRequestClose={closeEdit}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={[styles.modalSheet, { backgroundColor: theme.cardBackground }]}>

                        {/* Modal header */}
                        <View style={styles.modalHeader}>
                            <ThemedText style={styles.modalTitle}>Edit List</ThemedText>
                            <TouchableOpacity onPress={closeEdit}>
                                <Ionicons name="close" size={22} color={theme.title} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* ── List Title ───────────────────────── */}
                            <ThemedText style={styles.fieldLabel}>List Title</ThemedText>
                            <TextInput
                                style={[styles.textInput, {
                                    color: theme.title,
                                    backgroundColor: theme.background,
                                    borderColor: theme.uiBackground,
                                }]}
                                value={editTitle}
                                onChangeText={setEditTitle}
                                placeholder="List title"
                                placeholderTextColor={theme.iconColor}
                                returnKeyType="done"
                            />

                            {/* ── Repeat Days ──────────────────────── */}
                            <ThemedText style={[styles.fieldLabel, { marginTop: 18 }]}>
                                Repeat on
                            </ThemedText>
                            <View style={styles.daysRow}>
                                {WEEKDAYS.map((day) => {
                                    const active = editRepeatDays.includes(day);
                                    return (
                                        <TouchableOpacity
                                            key={day}
                                            onPress={() => toggleDay(day)}
                                            style={[
                                                styles.dayChip,
                                                active
                                                    ? { backgroundColor: Colors.primary }
                                                    : { borderColor: theme.iconColor, borderWidth: 1 },
                                            ]}
                                        >
                                            <ThemedText style={[styles.dayChipText, active && { color: '#fff' }]}>
                                                {day}
                                            </ThemedText>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            {/* ── Tasks Section ────────────────────── */}
                            <View style={styles.tasksSectionHeader}>
                                <ThemedText style={styles.fieldLabel}>Tasks</ThemedText>
                                <ThemedText style={[styles.taskHint, { color: theme.iconColor }]}>
                                    Tap ✕ to remove
                                </ThemedText>
                            </View>

                            {/* Existing tasks */}
                            {visibleTasks.length === 0 && newTasks.length === 0 && (
                                <ThemedText style={[styles.noTasksText, { color: theme.iconColor }]}>
                                    No tasks — add some below
                                </ThemedText>
                            )}

                            {visibleTasks.map((task) => (
                                <View
                                    key={task.$id}
                                    style={[styles.taskEditRow, { backgroundColor: theme.background, borderColor: theme.uiBackground }]}
                                >
                                    <Ionicons
                                        name="ellipse-outline"
                                        size={16}
                                        color={theme.iconColor}
                                        style={{ marginTop: 1 }}
                                    />
                                    <ThemedText style={styles.taskEditTitle} numberOfLines={1}>
                                        {task.title}
                                    </ThemedText>
                                    <TouchableOpacity onPress={() => markTaskForDelete(task.$id)}>
                                        <Ionicons name="close-circle" size={20} color={Colors.warning} />
                                    </TouchableOpacity>
                                </View>
                            ))}

                            {/* New tasks (pending save) */}
                            {newTasks.map((t) => (
                                <View
                                    key={t.tempId}
                                    style={[styles.taskEditRow, {
                                        backgroundColor: `${Colors.primary}15`,
                                        borderColor: `${Colors.primary}40`,
                                    }]}
                                >
                                    <Ionicons name="add-circle-outline" size={16} color={Colors.primary} style={{ marginTop: 1 }} />
                                    <ThemedText style={[styles.taskEditTitle, { color: Colors.primary }]} numberOfLines={1}>
                                        {t.title}
                                    </ThemedText>
                                    <TouchableOpacity onPress={() => removeNewTask(t.tempId)}>
                                        <Ionicons name="close-circle" size={20} color={Colors.warning} />
                                    </TouchableOpacity>
                                </View>
                            ))}

                            {/* Add new task input */}
                            <View style={[styles.addTaskRow, { backgroundColor: theme.background, borderColor: theme.uiBackground }]}>
                                <TextInput
                                    style={[styles.addTaskInput, { color: theme.title }]}
                                    value={newTaskInput}
                                    onChangeText={setNewTaskInput}
                                    placeholder="Add a task…"
                                    placeholderTextColor={theme.iconColor}
                                    returnKeyType="done"
                                    onSubmitEditing={addNewTask}
                                    blurOnSubmit={false}
                                />
                                <TouchableOpacity onPress={addNewTask} style={styles.addTaskBtn}>
                                    <Ionicons name="add-circle" size={26} color={Colors.primary} />
                                </TouchableOpacity>
                            </View>

                            {/* Save */}
                            <TouchableOpacity
                                style={[styles.saveBtn, { backgroundColor: Colors.primary }]}
                                onPress={handleSaveEdit}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <ThemedText style={styles.saveBtnText}>Save Changes</ThemedText>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </ThemedView>
    );
};

export default TodoDetailsScreen;

const styles = StyleSheet.create({
    container: { flex: 1 },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 16,
        gap: 10,
    },
    backBtn: { paddingTop: 4, paddingRight: 4 },
    headerTextGroup: { flex: 1 },
    title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
    subtitle: { fontSize: 13, opacity: 0.5, marginTop: 3 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 2 },
    actionBtn: { padding: 8, borderRadius: 10 },

    // Progress card
    progressCard: {
        marginHorizontal: 16, marginBottom: 12, borderRadius: 14, padding: 16,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    progressLabel: { fontSize: 13, fontWeight: '600', opacity: 0.6 },
    progressCount: { fontSize: 13, fontWeight: '700' },
    progressBarBg: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
    progressBarFill: { height: '100%', borderRadius: 4 },
    progressHint: { fontSize: 12, opacity: 0.5 },

    // Tasks card
    tasksCard: {
        marginHorizontal: 16, borderRadius: 14, padding: 0, overflow: 'hidden',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    },
    separator: { height: 1, marginHorizontal: 16 },
    emptyTasks: { alignItems: 'center', padding: 32, gap: 10 },
    emptyText: { fontSize: 14, opacity: 0.5 },

    // Edit modal
    modalOverlay: {
        flex: 1, justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    modalSheet: {
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        padding: 24, paddingBottom: 40, maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 24,
    },
    modalTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
    fieldLabel: {
        fontSize: 12, fontWeight: '700', opacity: 0.55,
        textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8,
    },
    textInput: {
        borderWidth: 1.5, borderRadius: 12,
        paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
        marginBottom: 4,
    },
    daysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
    dayChip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20 },
    dayChipText: { fontSize: 13, fontWeight: '600' },

    // Tasks edit section
    tasksSectionHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 10,
    },
    taskHint: { fontSize: 11, opacity: 0.7 },
    noTasksText: { fontSize: 13, opacity: 0.5, marginBottom: 12, textAlign: 'center' },

    taskEditRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        borderWidth: 1, borderRadius: 10,
        paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8,
    },
    taskEditTitle: { flex: 1, fontSize: 14, fontWeight: '500' },

    addTaskRow: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderRadius: 12,
        paddingHorizontal: 12, paddingVertical: 4,
        marginBottom: 20, marginTop: 4,
    },
    addTaskInput: { flex: 1, fontSize: 15, paddingVertical: 8 },
    addTaskBtn: { padding: 4 },

    saveBtn: {
        paddingVertical: 15, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
    },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
