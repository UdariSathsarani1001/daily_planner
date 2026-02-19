import { useContext } from 'react';
import { TodoListContext } from '../contexts/TodoListContext';

export default function useTodoLists() {
    const context = useContext(TodoListContext);
    if (context === undefined) {
        throw new Error('useTodoLists must be used within a TodoListProvider');
    }
    return context;
}
