import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
  useColorScheme,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import ThemedView from '../../components/ThemedView';
import ThemedText from '../../components/ThemedText';
import ThemedTextInput from '../../components/ThemedTextInput';
import ThemedButton from '../../components/ThemedButton';
import ThemedCard from '../../components/ThemedCard';
import Spacer from '../../components/Spacer';
import useTodoLists from '../../hooks/useTodoLists';
import useTasks from '../../hooks/useTasks';
import useUser from '../../hooks/useUser';
import { Colors } from '../../constants/Colors';
import { getTodayDate, dateToTimeString, formatTime } from '../../utils/dateHelpers';
import { Ionicons } from '@expo/vector-icons';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ─── Empty task template ───────────────────────────────────────────────────────
const newTaskTemplate = () => ({
  id: Math.random().toString(36).slice(2),
  title: '',
  timeMode: 'none', // 'none' | 'single' | 'range'
  time: '',
  startTime: '',
  endTime: '',
  showPicker: false,
  pickerTarget: null, // 'time' | 'startTime' | 'endTime'
});

// ─── TaskForm Row ──────────────────────────────────────────────────────────────
const TaskFormRow = ({ task, index, onChange, onRemove, theme }) => {
  const colorScheme = useColorScheme();
  const effectiveTheme = theme ?? (Colors[colorScheme] ?? Colors.light);

  const handleTimePicker = (event, selectedDate) => {
    onChange(index, { showPicker: false });
    if (event.type === 'dismissed' || !selectedDate) return;
    const timeStr = dateToTimeString(selectedDate);
    onChange(index, { [task.pickerTarget]: timeStr });
  };

  const openPicker = (target) => {
    Keyboard.dismiss();
    onChange(index, { showPicker: true, pickerTarget: target });
  };

  const timeLabel = (field) => {
    const val = task[field];
    return val ? formatTime(val) : 'Set time';
  };

  const getPickerValue = () => {
    const val = task[task.pickerTarget] || '00:00';
    const [h, m] = val.split(':');
    const date = new Date();
    date.setHours(parseInt(h) || 0);
    date.setMinutes(parseInt(m) || 0);
    return date;
  };

  return (
    <ThemedCard style={styles.taskRow}>
      {/* Task Title Row */}
      <View style={styles.taskTitleRow}>
        <ThemedTextInput
          style={styles.taskTitleInput}
          placeholder={`Task ${index + 1} title`}
          value={task.title}
          onChangeText={(text) => onChange(index, { title: text })}
          returnKeyType="done"
        />
        <TouchableOpacity onPress={() => onRemove(index)} style={styles.removeBtn}>
          <Ionicons name="close-circle" size={22} color={Colors.warning} />
        </TouchableOpacity>
      </View>

      {/* Time Mode Selector */}
      <View style={styles.timeModeRow}>
        {['none', 'single', 'range'].map((mode) => (
          <TouchableOpacity
            key={mode}
            style={[
              styles.modeChip,
              task.timeMode === mode && { backgroundColor: Colors.primary },
            ]}
            onPress={() => onChange(index, { timeMode: mode })}
          >
            <ThemedText
              style={[
                styles.modeChipText,
                task.timeMode === mode && { color: '#fff' },
              ]}
            >
              {mode === 'none' ? 'No Time' : mode === 'single' ? 'Time' : 'Range'}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      {/* Single Time Picker */}
      {task.timeMode === 'single' && (
        <TouchableOpacity
          style={[styles.timeButton, { borderColor: Colors.primary }]}
          onPress={() => openPicker('time')}
        >
          <Ionicons name="time-outline" size={14} color={Colors.primary} />
          <ThemedText style={[styles.timeButtonText, { color: Colors.primary }]}>
            {timeLabel('time')}
          </ThemedText>
        </TouchableOpacity>
      )}

      {/* Time Range Pickers */}
      {task.timeMode === 'range' && (
        <View style={styles.rangeRow}>
          <TouchableOpacity
            style={[styles.timeButton, styles.timeButtonHalf, { borderColor: Colors.primary }]}
            onPress={() => openPicker('startTime')}
          >
            <ThemedText style={[styles.timeButtonText, { color: Colors.primary }]}>
              From: {timeLabel('startTime')}
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeButton, styles.timeButtonHalf, { borderColor: Colors.primary }]}
            onPress={() => openPicker('endTime')}
          >
            <ThemedText style={[styles.timeButtonText, { color: Colors.primary }]}>
              To: {timeLabel('endTime')}
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* DateTimePicker */}
      {task.showPicker && (
        <DateTimePicker
          value={getPickerValue()}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimePicker}
        />
      )}
    </ThemedCard>
  );
};

// ─── Main Screen ───────────────────────────────────────────────────────────────
const CreateListScreen = () => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;

  const [listTitle, setListTitle] = useState('');
  const [repeatDays, setRepeatDays] = useState([]); // list-level repeat days
  const [tasks, setTasks] = useState([newTaskTemplate()]);
  const [loading, setLoading] = useState(false);

  const { createTodoList } = useTodoLists();
  const { createTask } = useTasks();
  const { user } = useUser();

  const handleDayToggle = (day) => {
    setRepeatDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleTaskChange = useCallback((index, updates) => {
    setTasks((prev) =>
      prev.map((t, i) => (i === index ? { ...t, ...updates } : t))
    );
  }, []);

  const handleAddTask = () => {
    setTasks((prev) => [...prev, newTaskTemplate()]);
  };

  const handleRemoveTask = (index) => {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!listTitle.trim()) {
      Alert.alert('Missing Title', 'Please enter a list title.');
      return;
    }
    const validTasks = tasks.filter((t) => t.title.trim());
    if (validTasks.length === 0) {
      Alert.alert('No Tasks', 'Please add at least one task with a title.');
      return;
    }

    setLoading(true);
    try {
      const today = getTodayDate();
      const newList = await createTodoList({
        title: listTitle.trim(),
        date: today,
        repeatDays,           // ← saved on the list
        createdAt: new Date().toISOString(),
      });

      // Create all tasks concurrently
      await Promise.all(
        validTasks.map((task) =>
          createTask(newList.$id, {
            title: task.title.trim(),
            time: task.timeMode === 'single' ? task.time : null,
            startTime: task.timeMode === 'range' ? task.startTime : null,
            endTime: task.timeMode === 'range' ? task.endTime : null,
          })
        )
      );

      // Reset form
      setListTitle('');
      setRepeatDays([]);
      setTasks([newTaskTemplate()]);
      router.replace('/');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create list. Please try again.');
      console.error('CreateList error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container} safe>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <ThemedText title style={styles.screenTitle}>New List</ThemedText>
          <ThemedText style={styles.screenSubtitle}>
            Organise your day with a task list
          </ThemedText>

          <Spacer height={20} />

          {/* List Title */}
          <ThemedText style={styles.sectionLabel}>List Title *</ThemedText>
          <ThemedTextInput
            style={styles.listTitleInput}
            placeholder="e.g. Morning Routine"
            value={listTitle}
            onChangeText={setListTitle}
            returnKeyType="done"
          />

          <Spacer height={20} />

          {/* Repeat Days (list-level) */}
          <ThemedText style={styles.sectionLabel}>Repeat on</ThemedText>
          <View style={styles.daysRow}>
            {WEEKDAYS.map((day) => {
              const active = repeatDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayChip,
                    active
                      ? { backgroundColor: Colors.primary }
                      : { borderColor: theme.iconColor, borderWidth: 1 },
                  ]}
                  onPress={() => handleDayToggle(day)}
                >
                  <ThemedText style={[styles.dayChipText, active && { color: '#fff' }]}>
                    {day}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>

          <Spacer height={24} />

          {/* Tasks Section */}
          <View style={styles.tasksSectionHeader}>
            <ThemedText style={styles.sectionLabel}>Tasks</ThemedText>
            <TouchableOpacity onPress={handleAddTask} style={styles.addTaskBtn}>
              <Ionicons name="add-circle" size={20} color={Colors.primary} />
              <ThemedText style={[styles.addTaskText, { color: Colors.primary }]}>
                Add Task
              </ThemedText>
            </TouchableOpacity>
          </View>

          {tasks.map((task, index) => (
            <TaskFormRow
              key={task.id}
              task={task}
              index={index}
              onChange={handleTaskChange}
              onRemove={handleRemoveTask}
              theme={theme}
            />
          ))}

          <Spacer height={32} />

          {/* Submit */}
          <ThemedButton
            onPress={handleSubmit}
            disabled={loading}
            style={styles.submitBtn}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <ThemedText style={styles.submitText}>Save List</ThemedText>
            )}
          </ThemedButton>

          <Spacer height={40} />
        </ScrollView>
      </TouchableWithoutFeedback>
    </ThemedView>
  );
};

export default CreateListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 14,
    opacity: 0.5,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  listTitleInput: {
    fontSize: 16,
    borderRadius: 12,
  },
  // Repeat days (list-level)
  daysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayChip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Tasks section
  tasksSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  addTaskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addTaskText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Task row card
  taskRow: {
    marginBottom: 12,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  taskTitleInput: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    fontSize: 15,
  },
  removeBtn: {
    padding: 2,
  },
  // Time mode chips
  timeModeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  modeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(104, 73, 167, 0.1)',
  },
  modeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  // Time buttons
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  timeButtonHalf: {
    flex: 1,
    alignSelf: 'auto',
  },
  timeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  // Submit button
  submitBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});