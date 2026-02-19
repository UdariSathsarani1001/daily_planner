import { createContext, useState, useCallback, useEffect } from 'react';
import { databases, client } from '../lib/appwrite';
import { ID, Permission, Query, Role } from 'react-native-appwrite';
import useUser from '../hooks/useUser';

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
const TASK_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID_TASK;

export const TaskContext = createContext();

export function TaskProvider({ children }) {
    const [tasksByList, setTasksByList] = useState({}); // { [listId]: Task[] }
    const [loadingTasks, setLoadingTasks] = useState(false);
    const { user } = useUser();

    const fetchTasksByListId = useCallback(async (listId) => {
        if (!listId) return;
        setLoadingTasks(true);
        try {
            // Only query by listId (must be indexed). Sort by createdAt client-side.
            const response = await databases.listDocuments(
                DATABASE_ID,
                TASK_COLLECTION_ID,
                [Query.equal('listId', listId), Query.limit(100)]
            );
            // Sort client-side by createdAt (avoids needing a createdAt index)
            const sorted = [...response.documents].sort((a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            );
            setTasksByList((prev) => ({ ...prev, [listId]: sorted }));
            return sorted;
        } catch (error) {
            console.error('Error fetching tasks:', error);
            return [];
        } finally {
            setLoadingTasks(false);
        }
    }, []);

    async function createTask(listId, taskData) {
        if (!user) throw new Error('User not authenticated');
        try {
            const data = {
                listId,
                title: taskData.title,
                isCompleted: false,
                time: taskData.time || null,
                startTime: taskData.startTime || null,
                endTime: taskData.endTime || null,
                createdAt: new Date().toISOString(),
            };
            const newTask = await databases.createDocument(
                DATABASE_ID,
                TASK_COLLECTION_ID,
                ID.unique(),
                data,
                [
                    Permission.read(Role.user(user.$id)),
                    Permission.update(Role.user(user.$id)),
                    Permission.delete(Role.user(user.$id)),
                ]
            );
            setTasksByList((prev) => ({
                ...prev,
                [listId]: [...(prev[listId] || []), newTask],
            }));
            return newTask;
        } catch (error) {
            console.error('Error creating task:', error);
            throw error;
        }
    }

    async function updateTaskCompletion(listId, taskId, isCompleted) {
        try {
            const updated = await databases.updateDocument(
                DATABASE_ID,
                TASK_COLLECTION_ID,
                taskId,
                { isCompleted }
            );
            setTasksByList((prev) => ({
                ...prev,
                [listId]: (prev[listId] || []).map((t) =>
                    t.$id === taskId ? { ...t, isCompleted: updated.isCompleted } : t
                ),
            }));
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }

    async function deleteTask(listId, taskId) {
        try {
            await databases.deleteDocument(DATABASE_ID, TASK_COLLECTION_ID, taskId);
            setTasksByList((prev) => ({
                ...prev,
                [listId]: (prev[listId] || []).filter((t) => t.$id !== taskId),
            }));
        } catch (error) {
            console.error('Error deleting task:', error);
            throw error;
        }
    }

    // Subscribe to task changes across all lists
    useEffect(() => {
        if (!user) {
            setTasksByList({});
            return;
        }
        const channel = `databases.${DATABASE_ID}.collections.${TASK_COLLECTION_ID}.documents`;
        const unSubscribe = client.subscribe(channel, (response) => {
            const { events, payload } = response;
            const listId = payload?.listId;
            if (!listId) return;

            if (events[0]?.includes('update')) {
                setTasksByList((prev) => ({
                    ...prev,
                    [listId]: (prev[listId] || []).map((t) =>
                        t.$id === payload.$id ? { ...t, ...payload } : t
                    ),
                }));
            }
        });
        return () => {
            if (unSubscribe) unSubscribe();
        };
    }, [user]);

    return (
        <TaskContext.Provider
            value={{
                tasksByList,
                loadingTasks,
                fetchTasksByListId,
                createTask,
                updateTaskCompletion,
                deleteTask,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}
