import Task from '../models/Task.js';
import mongoose from 'mongoose';

// @desc    Get all tasks with optional filtering and sorting
// @route   GET /api/tasks
// @access  Public
export const getTasks = async (req, res) => {
  try {
    const { status, priority, sort } = req.query;
    
    // Build query object
    const query = {};
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }

    // Retrieve tasks from MongoDB
    let tasks = await Task.find(query);

    // Perform sorting
    // We do sorting in memory to support complex priority sorting and custom defaults
    if (sort === 'dueDate') {
      tasks.sort((a, b) => {
        // Tasks with no due date go to the end
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else if (sort === 'priority') {
      const priorityWeights = { 'High': 3, 'Medium': 2, 'Low': 1 };
      tasks.sort((a, b) => {
        return (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0);
      });
    } else if (sort === 'createdAt') {
      tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      // Default sort: nearest due date first (if present), else most recently created
      tasks.sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving tasks', error: error.message });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Public
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving task', error: error.message });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
export const createTask = async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    // Server-side validations
    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' });
    }
    if (title.length > 100) {
      return res.status(400).json({ message: 'Title cannot exceed 100 characters' });
    }
    if (description && description.length > 300) {
      return res.status(400).json({ message: 'Description cannot exceed 300 characters' });
    }

    // Additional due date validation
    let parsedDueDate = null;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({ message: 'Invalid due date format' });
      }
    }

    const task = new Task({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'Medium',
      status: status || 'Pending',
      dueDate: parsedDueDate
    });

    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error creating task', error: error.message });
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Public
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, dueDate } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    // Find the task
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Validate updates if provided
    if (title !== undefined) {
      if (!title || title.trim() === '') {
        return res.status(400).json({ message: 'Task title cannot be empty' });
      }
      if (title.length > 100) {
        return res.status(400).json({ message: 'Title cannot exceed 100 characters' });
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      if (description && description.length > 300) {
        return res.status(400).json({ message: 'Description cannot exceed 300 characters' });
      }
      task.description = description ? description.trim() : '';
    }

    if (priority !== undefined) {
      if (!['Low', 'Medium', 'High'].includes(priority)) {
        return res.status(400).json({ message: 'Priority must be Low, Medium, or High' });
      }
      task.priority = priority;
    }

    if (status !== undefined) {
      if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({ message: 'Status must be Pending, In Progress, or Completed' });
      }
      task.status = status;
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        task.dueDate = undefined;
      } else {
        const parsedDueDate = new Date(dueDate);
        if (isNaN(parsedDueDate.getTime())) {
          return res.status(400).json({ message: 'Invalid due date format' });
        }
        task.dueDate = parsedDueDate;
      }
    }

    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error updating task', error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.deleteOne();
    res.status(200).json({ message: 'Task removed successfully', id });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting task', error: error.message });
  }
};
