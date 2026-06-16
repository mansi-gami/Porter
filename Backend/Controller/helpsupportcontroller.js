import HelpSupport from '../Model/helpsupportmodel.js';
import Notification from '../Model/notificationmodel.js';
import User from '../Model/usermodel.js';

// Create Help & Support Request
export const createHelpSupport = async (req, res) => {
  try {
    const { userId, email, description } = req.body;

    if (!email || !description) {
      return res.status(400).json({ message: 'email and description are required' });
    }

    const helpSupport = new HelpSupport({
      userId,
      email,
      description
    });

    await helpSupport.save();

    const user = await User.findById(userId);

    // Create notification for admin
    await Notification.create({
      title: 'New Help & Support Request',
      message: `${user?.name || email} submitted a new help & support request`,
      type: 'system'
    });

    res.status(201).json({
      message: 'Help & Support request created successfully',
      helpSupport
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get All Help & Support Requests
export const getAllHelpSupport = async (req, res) => {
  try {
    const helpSupports = await HelpSupport.find({ isDeleted: false })
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Help & Support requests fetched successfully',
      count: helpSupports.length,
      helpSupports
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Help & Support By ID
export const getHelpSupportById = async (req, res) => {
  try {
    const { id } = req.params;

    const helpSupport = await HelpSupport.findById(id)
      .populate('userId', 'name email phone');

    if (!helpSupport) {
      return res.status(404).json({ message: 'Help & Support request not found' });
    }

    res.status(200).json({
      message: 'Help & Support request fetched successfully',
      helpSupport
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update Help & Support
export const updateHelpSupport = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, status, priority, description } = req.body;

    const helpSupport = await HelpSupport.findById(id);
    if (!helpSupport) {
      return res.status(404).json({ message: 'Help & Support request not found' });
    }

    if (helpSupport.isUpdated) {
      return res.status(400).json({ message: 'This request has already been updated once' });
    }

    if (status) helpSupport.status = status;
    if (priority) helpSupport.priority = priority;
    if (description) helpSupport.description = description;
    if (email) helpSupport.email = email;
    
    helpSupport.isUpdated = true;

    await helpSupport.save();

    res.status(200).json({
      message: 'Help & Support request updated successfully',
      helpSupport
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete Help & Support (Soft Delete)
export const deleteHelpSupport = async (req, res) => {
  try {
    const { id } = req.params;

    const helpSupport = await HelpSupport.findById(id);
    if (!helpSupport) {
      return res.status(404).json({ message: 'Help & Support request not found' });
    }

    helpSupport.isDeleted = true;
    await helpSupport.save();

    res.status(200).json({ message: 'Help & Support request deleted successfully',helpSupport });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin Reply to Help & Support
export const replyHelpSupport = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply) {
      return res.status(400).json({ message: 'Reply is required' });
    }

    const helpSupport = await HelpSupport.findById(id);
    if (!helpSupport) {
      return res.status(404).json({ message: 'Help & Support request not found' });
    }

    helpSupport.reply = reply;
    helpSupport.repliedAt = new Date();
    helpSupport.status = 'resolved';
    await helpSupport.save();

    // Create notification for user
    if (helpSupport.userId) {
      await Notification.create({
        userId: helpSupport.userId,
        title: 'Help & Support Reply',
        message: 'Admin has replied to your help & support request',
        type: 'system'
      });
    }

    res.status(200).json({
      message: 'Reply sent successfully',
      helpSupport
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

  



// Delete All Help & Support (Admin - permanent delete)
export const deleteAllHelpSupport = async (req, res) => {
  try {
    const result = await HelpSupport.deleteMany({});

    res.status(200).json({
      message: 'All Help & Support requests deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
