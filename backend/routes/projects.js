const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');
const User = require('../models/User');

// @route   POST api/projects
// @desc    Create a project (creator becomes Admin)
router.post('/', auth, async (req, res) => {
  try {
    const newProject = new Project({
      name: req.body.name,
      description: req.body.description,
      admin: req.user.id,
      members: [req.user.id] // Admin is also a member
    });

    const project = await newProject.save();
    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/projects
// @desc    Get all projects user is a part of
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user.id }).populate('admin', ['name', 'email']).populate('members', ['name', 'email']);
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/projects/:id
// @desc    Get project by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('admin', ['name', 'email']).populate('members', ['name', 'email']);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    // Check if user is part of project
    if (!project.members.some(member => member._id.toString() === req.user.id)) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/projects/:id/members
// @desc    Add member to project
router.put('/:id/members', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Only Admin can add members
    if (project.admin.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized, Admin only' });
    }

    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (project.members.includes(user.id)) {
      return res.status(400).json({ message: 'User already in project' });
    }

    project.members.push(user.id);
    await project.save();

    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
