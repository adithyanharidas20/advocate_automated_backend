const Task = require('../models/Task');
const Case = require('../models/Case');

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private/Advocate
exports.createTask = async (req, res) => {
  try {
    const { title, description, caseId, assignedTo, priority, deadline } = req.body;

    // Verify case belongs to advocate
    const caseData = await Case.findOne({ 
      _id: caseId, 
      advocate: req.user.id 
    });

    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const task = await Task.create({
      title,
      description,
      case: caseId,
      assignedTo,
      assignedBy: req.user.id,
      priority,
      deadline
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('case', 'caseNumber title');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: populatedTask
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all tasks created by advocate
// @route   GET /api/tasks
// @access  Private/Advocate
exports.getTasks = async (req, res) => {
  try {
    const { status, caseId } = req.query;
    
    const query = { assignedBy: req.user.id };
    
    if (status) query.status = status;
    if (caseId) query.case = caseId;

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('case', 'caseNumber title')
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
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email phone')
      .populate('assignedBy', 'name email phone')
      .populate('case', 'caseNumber title description');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (task.assignedBy.toString() !== req.user.id && 
        task.assignedTo._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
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

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private/Advocate
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findOne({ 
      _id: req.params.id, 
      assignedBy: req.user.id 
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, priority, deadline, status } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (priority) task.priority = priority;
    if (deadline) task.deadline = deadline;
    if (status) task.status = status;

    await task.save();

    task = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('case', 'caseNumber title');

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

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Advocate
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ 
      _id: req.params.id, 
      assignedBy: req.user.id 
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get task statistics
// @route   GET /api/tasks/statistics
// @access  Private/Advocate
exports.getTaskStatistics = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments({ assignedBy: req.user.id });
    const tasksByStatus = await Task.aggregate([
      { $match: { assignedBy: req.user.id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const overdueTasks = await Task.find({ 
      assignedBy: req.user.id,
      status: 'Overdue'
    })
      .populate('assignedTo', 'name')
      .populate('case', 'caseNumber');

    const completionRate = await Task.aggregate([
      { $match: { assignedBy: req.user.id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      statistics: {
        totalTasks,
        tasksByStatus,
        overdueTasks: overdueTasks.length,
        overdueTasksList: overdueTasks,
        completionRate: completionRate.length > 0 
          ? (completionRate[0].completed / completionRate[0].total * 100).toFixed(2) 
          : 0
      }
    });
  } catch (error) {
    console.error('Get task statistics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};