const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const Project = require('../models/Project');

// @route   POST api/tasks
// @desc    Create a task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, dueDate, priority, project, assignedTo } = req.body;

    // Check if project exists and user is admin
    const proj = await Project.findById(project);
    if (!proj) return res.status(404).json({ message: 'Project not found' });
    
    // Only Admin can create tasks
    if (proj.admin.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized, Admin only' });
    }

    const newTask = new Task({
      title,
      description,
      dueDate,
      priority,
      project,
      assignedTo: assignedTo || null
    });

    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/tasks/project/:projectId
// @desc    Get all tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const proj = await Project.findById(req.params.projectId);
    if (!proj) return res.status(404).json({ message: 'Project not found' });

    // Check if user is a member
    if (!proj.members.includes(req.user.id)) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const tasks = await Task.find({ project: req.params.projectId }).populate('assignedTo', ['name', 'email']);
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/tasks/:id
// @desc    Update task (Member can update status, Admin can update anything)
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const proj = await Project.findById(task.project);

    // If user is admin, they can update all fields
    if (proj.admin.toString() === req.user.id) {
      Object.assign(task, req.body);
    } else {
      // If user is just a member (and assigned to the task), they can only update status
      if (task.assignedTo && task.assignedTo.toString() === req.user.id) {
        if (req.body.status) task.status = req.body.status;
      } else {
        return res.status(401).json({ message: 'Not authorized' });
      }
    }

    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/tasks/dashboard
// @desc    Get dashboard metrics for user
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    // Tasks assigned to user
    const tasks = await Task.find({ assignedTo: req.user.id });
    
    const totalTasks = tasks.length;
    const tasksByStatus = {
      'To Do': tasks.filter(t => t.status === 'To Do').length,
      'In Progress': tasks.filter(t => t.status === 'In Progress').length,
      'Done': tasks.filter(t => t.status === 'Done').length
    };
    
    const now = new Date();
    const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Done').length;

    // Get all projects user is part of to show team stats
    const projects = await Project.find({ members: req.user.id });
    const projectIds = projects.map(p => p._id);
    
    // Total team tasks in projects where user is member
    const teamTasks = await Task.find({ project: { $in: projectIds } });

    res.json({
      myTasks: totalTasks,
      myTasksByStatus: tasksByStatus,
      myOverdueTasks: overdueTasks,
      teamTotalTasks: teamTasks.length,
      projectsCount: projects.length
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
