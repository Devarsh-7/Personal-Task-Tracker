import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, ListTodo, RefreshCw, AlertCircle, FileQuestion } from 'lucide-react';
import Stats from './components/Stats';
import TaskFilters from './components/TaskFilters';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import Toast from './components/Toast';

// Read API base URL from Vite environment variables (fallback to local host)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering and sorting state
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [sort, setSort] = useState('dueDate');

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const hideToast = () => {
    setToast(null);
  };

  // Fetch tasks when filters or sorting change
  const fetchTasks = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (sort) params.sort = sort;

      const response = await axios.get(`${API_BASE_URL}/tasks`, { params });
      setTasks(response.data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError(err.response?.data?.message || 'Could not connect to the task database. Check if your server is running.');
      showToast('Error connecting to task service', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filters, sort]);

  // Handle inline status updates (optimistic update)
  const handleStatusChange = async (taskId, newStatus) => {
    const previousTasks = [...tasks];
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));

    try {
      await axios.put(`${API_BASE_URL}/tasks/${taskId}`, { status: newStatus });
      showToast('Task status updated', 'success');
      // Refetch in background to sync sorted weights or values
      fetchTasks(true);
    } catch (err) {
      setTasks(previousTasks);
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  // Handle task deletion (optimistic update)
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    const previousTasks = [...tasks];
    setTasks(prev => prev.filter(t => t._id !== taskId));

    try {
      await axios.delete(`${API_BASE_URL}/tasks/${taskId}`);
      showToast('Task deleted successfully', 'success');
      // Fetch stats background sync
      fetchTasks(true);
    } catch (err) {
      setTasks(previousTasks);
      showToast(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  // Handle form submission (create/update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        // Update task
        const response = await axios.put(`${API_BASE_URL}/tasks/${editingTask._id}`, formData);
        setTasks(prev => prev.map(t => t._id === editingTask._id ? response.data : t));
        showToast('Task updated successfully', 'success');
      } else {
        // Create task
        const response = await axios.post(`${API_BASE_URL}/tasks`, formData);
        setTasks(prev => [response.data, ...prev]);
        showToast('Task created successfully', 'success');
      }
      setIsFormOpen(false);
      setEditingTask(null);
      // Refetch to apply proper sorting
      await fetchTasks(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Validation or Server error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenCreateForm = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  return (
    <div className="ambient-bg min-h-screen text-[#e4e2e4] font-body-md overflow-x-hidden pb-16">
      {/* Navigation Header */}
      <header className="fixed top-0 w-full z-40 bg-[#131315]/60 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center justify-between px-6 py-4 max-w-[1200px] mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-secondary/10 border border-secondary/30 flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-secondary" />
            </div>
            <h1 className="font-sans text-title-md md:text-[22px] text-on-surface tracking-tight font-bold">
              Personal Task Tracker
            </h1>
          </div>
          
          <button 
            onClick={handleOpenCreateForm}
            className="glass-button-primary text-on-secondary px-6 py-2 rounded-lg font-sans text-label-md flex items-center gap-2 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="pt-24 px-6 max-w-[1200px] mx-auto">
        {/* Stats Overview */}
        <Stats tasks={tasks} />

        {/* Filters and Search controls */}
        <TaskFilters 
          filters={filters} 
          setFilters={setFilters} 
          sort={sort} 
          setSort={setSort} 
        />

        {/* Dynamic State Views */}
        {loading && tasks.length === 0 ? (
          /* Loading Indicator */
          <div className="glass-panel rounded-xl p-16 flex flex-col items-center justify-center min-h-[300px]">
            <RefreshCw className="w-10 h-10 text-secondary animate-spin mb-4" />
            <p className="font-sans text-label-md text-on-surface-variant">Syncing with task database...</p>
          </div>
        ) : error ? (
          /* Error State Panel */
          <div className="glass-panel rounded-xl p-16 flex flex-col items-center justify-center min-h-[300px] border-[#f43f5e]/30 bg-[#f43f5e]/5">
            <AlertCircle className="w-12 h-12 text-[#ff6b8b] mb-4" />
            <h3 className="font-sans text-title-md text-on-surface mb-2 font-semibold">Connection Failure</h3>
            <p className="font-sans text-body-md text-on-surface-variant text-center max-w-md mb-6">{error}</p>
            <button
              onClick={fetchTasks}
              className="glass-button-secondary text-on-surface px-6 py-2 rounded-lg font-sans text-label-md flex items-center gap-2 active:scale-95 transition-transform"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Connection
            </button>
          </div>
        ) : tasks.length === 0 ? (
          /* Empty State View */
          <div className="glass-panel rounded-xl p-16 flex flex-col items-center justify-center min-h-[300px]">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <FileQuestion className="w-8 h-8 text-on-surface-variant" />
            </div>
            <h3 className="font-sans text-title-md text-on-surface mb-2 font-semibold">No Tasks Found</h3>
            <p className="font-sans text-body-md text-on-surface-variant text-center max-w-sm mb-6">
              There are no tasks matching your filters. Create a new task to get started!
            </p>
            <button
              onClick={handleOpenCreateForm}
              className="glass-button-primary text-on-secondary px-6 py-2 rounded-lg font-sans text-label-md flex items-center gap-2 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              Create First Task
            </button>
          </div>
        ) : (
          /* Task Grid List */
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map(task => (
              <TaskCard 
                key={task._id} 
                task={task} 
                onEdit={handleOpenEditForm}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
              />
            ))}
          </section>
        )}
      </main>

      {/* Task Form Modal Drawer */}
      <TaskForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        editingTask={editingTask}
        isSubmitting={isSubmitting}
      />

      {/* Dynamic Toast Feedback alerts */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}
    </div>
  );
}

export default App;
