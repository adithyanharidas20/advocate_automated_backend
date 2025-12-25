const Task = require('../models/Task');
const Case = require('../models/Case');
const User = require('../models/User');

// @desc    Get junior dashboard
// @route   GET /api/junior/dashboard
// @access  Private/Junior
exports.getDashboard = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments({ assignedTo: req.user.id });
    const pendingTasks = await Task.countDocuments({ 
      assignedTo: req.user.id, 
      status: 'Pending' 
    });
    const inProgressTasks = await Task.countDocuments({ 
      assignedTo: req.user.id, 
      status: 'In Progress' 
    });
    const completedTasks = await Task.countDocuments({ 
      assignedTo: req.user.id, 
      status: 'Completed' 
    });
    const overdueTasks = await Task.countDocuments({ 
      assignedTo: req.user.id, 
      status: 'Overdue' 
    });

    const recentTasks = await Task.find({ assignedTo: req.user.id })
      .populate('case', 'caseNumber title')
      .populate('assignedBy', 'name email')
      .sort({ deadline: 1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks
      },
      recentTasks
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all tasks assigned to junior
// @route   GET /api/junior/tasks
// @access  Private/Junior
exports.getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { assignedTo: req.user.id };
    
    if (status) {
      query.status = status;
    }

    const tasks = await Task.find(query)
      .populate('case', 'caseNumber title status')
      .populate('assignedBy', 'name email')
      .sort({ deadline: 1 });

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single task
// @route   GET /api/junior/tasks/:id
// @access  Private/Junior
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ 
      _id: req.params.id, 
      assignedTo: req.user.id 
    })
      .populate('case', 'caseNumber title description status')
      .populate('assignedBy', 'name email phone');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update task progress
// @route   PUT /api/junior/tasks/:id
// @access  Private/Junior
exports.updateTask = async (req, res) => {
  try {
    const { status, progress, notes } = req.body;
    
    const task = await Task.findOne({ 
      _id: req.params.id, 
      assignedTo: req.user.id 
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (status) task.status = status;
    if (progress !== undefined) task.progress = progress;
    if (notes) task.notes = notes;
    
    if (status === 'Completed') {
      task.completedDate = new Date();
      task.progress = 100;
    }

    await task.save();

    res.json({
      success: true,
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Mark task as completed
// @route   PUT /api/junior/tasks/:id/complete
// @access  Private/Junior
exports.completeTask = async (req, res) => {
  try {
    const task = await Task.findOne({ 
      _id: req.params.id, 
      assignedTo: req.user.id 
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = 'Completed';
    task.progress = 100;
    task.completedDate = new Date();
    
    if (req.body.notes) {
      task.notes = req.body.notes;
    }

    await task.save();

    res.json({
      success: true,
      message: 'Task marked as completed',
      task
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get assigned cases
// @route   GET /api/junior/cases
// @access  Private/Junior
exports.getAssignedCases = async (req, res) => {
  try {
    const cases = await Case.find({ juniorAdvocates: req.user.id })
      .populate('advocate', 'name email phone')
      .populate('client', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (error) {
    console.error('Get assigned cases error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get case details
// @route   GET /api/junior/cases/:id
// @access  Private/Junior
exports.getCaseDetails = async (req, res) => {
  try {
    const caseData = await Case.findOne({ 
      _id: req.params.id, 
      juniorAdvocates: req.user.id 
    })
      .populate('advocate', 'name email phone')
      .populate('client', 'name email phone')
      .populate('caseHistory.updatedBy', 'name');

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found or not assigned to you' });
    }

    res.json({
      success: true,
      case: caseData
    });
  } catch (error) {
    console.error('Get case details error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get senior advocate details
// @route   GET /api/junior/senior
// @access  Private/Junior
exports.getSeniorAdvocate = async (req, res) => {
  try {
    const junior = await User.findById(req.user.id).populate('seniorAdvocate', '-password');

    if (!junior || !junior.seniorAdvocate) {
      return res.status(404).json({ message: 'Senior advocate not found' });
    }

    res.json({
      success: true,
      seniorAdvocate: junior.seniorAdvocate
    });
  } catch (error) {
    console.error('Get senior advocate error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};