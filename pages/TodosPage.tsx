
import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { Todo } from '../types';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const TodosPage: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTodo, setCurrentTodo] = useState<Partial<Todo> | null>(null);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getTodos();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch todos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleOpenModal = (todo: Partial<Todo> | null = null) => {
    setCurrentTodo(todo || { title: '', description: '', isDone: false });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentTodo(null);
  };

  const handleSaveTodo = async () => {
    if (!currentTodo) return;
    try {
      if (currentTodo.id) {
        await apiService.updateTodo(currentTodo.id, { title: currentTodo.title, description: currentTodo.description, isDone: currentTodo.isDone });
      } else {
        await apiService.createTodo({ title: currentTodo.title || '', description: currentTodo.description });
      }
      fetchTodos();
      handleCloseModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save todo.');
    }
  };

  const handleDeleteTodo = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
        try {
            await apiService.deleteTodo(id);
            fetchTodos();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete todo.');
        }
    }
  };
  
  const toggleTodoStatus = async (todo: Todo) => {
    try {
      await apiService.updateTodo(todo.id, { isDone: !todo.isDone });
      fetchTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update todo status.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Todos</h1>
        <button
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105"
        >
          Add Todo
        </button>
      </div>
      
      {loading && <Spinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      
      {!loading && !error && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {todos.map((todo) => (
              <li key={todo.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <input type="checkbox" checked={todo.isDone} onChange={() => toggleTodoStatus(todo)} className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"/>
                  <div>
                    <p className={`font-medium ${todo.isDone ? 'line-through text-gray-500' : ''}`}>{todo.title}</p>
                    {todo.description && <p className={`text-sm text-gray-500 ${todo.isDone ? 'line-through' : ''}`}>{todo.description}</p>}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                   <button onClick={() => handleOpenModal(todo)} className="text-indigo-500 hover:text-indigo-700 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                   </button>
                   <button onClick={() => handleDeleteTodo(todo.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                   </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isModalOpen && currentTodo && (
        <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentTodo.id ? 'Edit Todo' : 'Create Todo'}>
          <div className="space-y-4">
             <input
              type="text"
              placeholder="Title"
              value={currentTodo.title}
              onChange={(e) => setCurrentTodo({ ...currentTodo, title: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
            />
            <textarea
              placeholder="Description (optional)"
              value={currentTodo.description || ''}
              onChange={(e) => setCurrentTodo({ ...currentTodo, description: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              rows={3}
            />
            <div className="flex justify-end space-x-2">
              <button onClick={handleCloseModal} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">Cancel</button>
              <button onClick={handleSaveTodo} className="px-4 py-2 rounded bg-indigo-600 text-white">Save</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TodosPage;
