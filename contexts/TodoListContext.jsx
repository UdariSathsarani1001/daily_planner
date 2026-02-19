import { createContext, useState, useEffect, useCallback } from 'react';
import { databases, client } from '../lib/appwrite';
import { ID, Permission, Query, Role } from 'react-native-appwrite';
import useUser from '../hooks/useUser';
import { getTodayDate, getTodayWeekday } from '../utils/dateHelpers';

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
const LIST_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID_LIST;

export const TodoListContext = createContext();

export function TodoListProvider({ children }) {
    const [todayLists, setTodayLists] = useState([]);   // lists for home tab
    const [allLists, setAllLists] = useState([]);        // lists for All Lists tab
    const [loading, setLoading] = useState(false);
    const { user } = useUser();

    // ── Fetch lists for TODAY (by repeatDays only) ────────────────────────────
    const fetchTodayLists = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const todayWeekday = getTodayWeekday();

            const listsResponse = await databases.listDocuments(
                DATABASE_ID,
                LIST_COLLECTION_ID,
                [Query.equal('userId', user.$id), Query.limit(100)]
            );

            // Home shows ONLY lists where repeatDays includes today's weekday
            const filtered = listsResponse.documents.filter(
                (l) => Array.isArray(l.repeatDays) && l.repeatDays.includes(todayWeekday)
            );

            setTodayLists(filtered);
        } catch (error) {
            console.error('Error fetching today lists:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // ── Fetch ALL lists (for All Lists tab) ───────────────────────────────────
    const fetchAllLists = useCallback(async () => {
        if (!user) return;
        try {
            const listsResponse = await databases.listDocuments(
                DATABASE_ID,
                LIST_COLLECTION_ID,
                [Query.equal('userId', user.$id), Query.limit(200)]
            );
            // sort newest first
            const sorted = [...listsResponse.documents].sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            setAllLists(sorted);
        } catch (error) {
            console.error('Error fetching all lists:', error);
        }
    }, [user]);

    async function createTodoList(data) {
        try {
            const listData = { ...data, userId: user.$id };
            const newList = await databases.createDocument(
                DATABASE_ID,
                LIST_COLLECTION_ID,
                ID.unique(),
                listData,
                [
                    Permission.read(Role.user(user.$id)),
                    Permission.update(Role.user(user.$id)),
                    Permission.delete(Role.user(user.$id)),
                ]
            );
            return newList;
        } catch (error) {
            console.error('Error creating todo list:', error);
            throw error;
        }
    }

    async function deleteTodoList(listId) {
        try {
            await databases.deleteDocument(DATABASE_ID, LIST_COLLECTION_ID, listId);
            setTodayLists((prev) => prev.filter((l) => l.$id !== listId));
            setAllLists((prev) => prev.filter((l) => l.$id !== listId));
        } catch (error) {
            console.error('Error deleting todo list:', error);
            throw error;
        }
    }

    useEffect(() => {
        if (!user) {
            setTodayLists([]);
            setAllLists([]);
            return;
        }

        fetchTodayLists();
        fetchAllLists();

        const channel = `databases.${DATABASE_ID}.collections.${LIST_COLLECTION_ID}.documents`;
        const unSubscribe = client.subscribe(channel, (response) => {
            const { events, payload } = response;

            if (events[0]?.includes('create') && payload?.userId === user.$id) {
                // Add to allLists immediately
                setAllLists((prev) => {
                    if (prev.find((l) => l.$id === payload.$id)) return prev;
                    return [payload, ...prev];
                });
                // Add to todayLists if it repeats today
                const todayWeekday = getTodayWeekday();
                if (Array.isArray(payload.repeatDays) && payload.repeatDays.includes(todayWeekday)) {
                    setTodayLists((prev) => {
                        if (prev.find((l) => l.$id === payload.$id)) return prev;
                        return [...prev, payload];
                    });
                }
            }

            if (events[0]?.includes('delete') && payload?.userId === user.$id) {
                setTodayLists((prev) => prev.filter((l) => l.$id !== payload.$id));
                setAllLists((prev) => prev.filter((l) => l.$id !== payload.$id));
            }
        });

        return () => { if (unSubscribe) unSubscribe(); };
    }, [user]);

    return (
        <TodoListContext.Provider
            value={{
                todayLists, loading, fetchTodayLists,
                allLists, fetchAllLists,
                createTodoList, deleteTodoList,
            }}
        >
            {children}
        </TodoListContext.Provider>
    );
}
