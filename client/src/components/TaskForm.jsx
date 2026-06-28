import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';

const TaskForm = ({ isOpen, onClose, onSubmit, editingTask, isSubmitting }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    dueDate: ''
  });

  const [errors, setErrors] = useState({});

  // Reset form or load editing task values
  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || '',
        description: editingTask.description || '',
        priority: editingTask.priority || 'Medium',
        status: editingTask.status || 'Pending',
        dueDate: editingTask.dueDate ? editingTask.dueDate.substring(0, 10) : ''
      });
      setErrors({});
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Pending',
        dueDate: ''
      });
      setErrors({});
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Live validation clearing
    if (name === 'title' && value.trim() !== '') {
      setErrors(prev => ({ ...prev, title: null }));
    }
    if (name === 'title' && value.length > 100) {
      setErrors(prev => ({ ...prev, title: 'Title cannot exceed 100 characters' }));
    }
    if (name === 'description' && value.length <= 300) {
      setErrors(prev => ({ ...prev, description: null }));
    }
    if (name === 'description' && value.length > 300) {
      setErrors(prev => ({ ...prev, description: 'Description cannot exceed 300 characters' }));
    }
    if (name === 'dueDate') {
      setErrors(prev => ({ ...prev, dueDate: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title || formData.title.trim() === '') {
      newErrors.title = 'Task title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }

    if (formData.description && formData.description.length > 300) {
      newErrors.description = 'Description cannot exceed 300 characters';
    }

    if (formData.dueDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(formData.dueDate);
      selectedDate.setHours(0, 0, 0, 0);

      // Only check past date for *new* tasks to prevent breaking existing overdue tasks
      if (!editingTask && selectedDate < today) {
        newErrors.dueDate = 'Due date cannot be in the past';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="glass-modal w-full max-w-lg rounded-2xl overflow-hidden toast-enter flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-sans text-title-md text-on-surface font-semibold">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button 
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-on-surface-variant hover:bg-white/5 hover:text-on-surface transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Title */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label htmlFor="title" className="font-sans text-label-md text-on-surface-variant font-medium">
                Title <span className="text-[#f43f5e]">*</span>
              </label>
              <span className={`text-[11px] font-sans ${formData.title.length > 100 ? 'text-[#f43f5e]' : 'text-on-surface-variant/65'}`}>
                {formData.title.length}/100
              </span>
            </div>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="e.g. Design Landing Page"
              className={`w-full bg-[#131315]/60 border rounded-lg py-2 px-3 text-on-surface font-sans placeholder-on-surface-variant/40 focus:outline-none focus:ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                errors.title 
                  ? 'border-[#f43f5e] focus:border-[#f43f5e] focus:ring-[#f43f5e]/25' 
                  : 'border-white/10 focus:border-secondary focus:ring-secondary/25'
              }`}
            />
            {errors.title && (
              <p className="text-[#ff6b8b] text-xs flex items-center gap-1 font-sans mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label htmlFor="description" className="font-sans text-label-md text-on-surface-variant font-medium">
                Description
              </label>
              <span className={`text-[11px] font-sans ${formData.description.length > 300 ? 'text-[#f43f5e]' : 'text-on-surface-variant/65'}`}>
                {formData.description.length}/300
              </span>
            </div>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={isSubmitting}
              rows="3"
              placeholder="Describe the task objective..."
              className={`w-full bg-[#131315]/60 border rounded-lg py-2 px-3 text-on-surface font-sans placeholder-on-surface-variant/40 focus:outline-none focus:ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                errors.description 
                  ? 'border-[#f43f5e] focus:border-[#f43f5e] focus:ring-[#f43f5e]/25' 
                  : 'border-white/10 focus:border-secondary focus:ring-secondary/25'
              }`}
            />
            {errors.description && (
              <p className="text-[#ff6b8b] text-xs flex items-center gap-1 font-sans mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="priority" className="font-sans text-label-md text-on-surface-variant font-medium">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full bg-[#131315]/60 border border-white/10 rounded-lg py-2 px-3 text-on-surface font-sans focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="status" className="font-sans text-label-md text-on-surface-variant font-medium">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full bg-[#131315]/60 border border-white/10 rounded-lg py-2 px-3 text-on-surface font-sans focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-1">
            <label htmlFor="dueDate" className="font-sans text-label-md text-on-surface-variant font-medium">
              Due Date
            </label>
            <div className="relative">
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`w-full bg-[#131315]/60 border rounded-lg py-2 px-3 text-on-surface font-sans focus:outline-none focus:ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  errors.dueDate 
                    ? 'border-[#f43f5e] focus:border-[#f43f5e] focus:ring-[#f43f5e]/25' 
                    : 'border-white/10 focus:border-secondary focus:ring-secondary/25'
                }`}
              />
            </div>
            {errors.dueDate && (
              <p className="text-[#ff6b8b] text-xs flex items-center gap-1 font-sans mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.dueDate}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-2 rounded-lg font-sans text-label-md text-on-surface border border-white/10 hover:bg-white/5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="glass-button-primary text-on-secondary px-6 py-2 rounded-lg font-sans text-label-md active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-transform flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-on-secondary" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>{editingTask ? 'Saving...' : 'Creating...'}</span>
                </>
              ) : (
                editingTask ? 'Save Changes' : 'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
