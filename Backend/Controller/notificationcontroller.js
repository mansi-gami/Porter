import Notification from '../Model/notificationmodel.js';
import User from '../Model/usermodel.js';
import Driver from '../Model/drivermodel.js';

// Send Notification
export const sendNotification = async (req, res) => {
  try {
    const { userId, title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'title and message are required' });
    }

    const notification = new Notification({
      userId,
      title,
      message
    });

    await notification.save();

    res.status(201).json({
      message: 'Notification sent successfully',
      notification
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Send Notification To All Users
  export const sendNotificationToAll = async (req, res) => {
    try {
      const { title, message, type } = req.body;

      if (!title || !message) {
        return res.status(400).json({ message: 'title and message are required' });
      }

      const users = await User.find().select('_id');
      const drivers = await Driver.find().select('_id');
      
      const userNotifications = users.map(user => ({
        userId: user._id,
        title,
        message,
        type: type || 'system'
      }));

      const driverNotifications = drivers.map(driver => ({
        driverId: driver._id,
        title,
        message,
        type: type || 'system'
      }));

      const allNotifications = [...userNotifications, ...driverNotifications];
      await Notification.insertMany(allNotifications);

      res.status(201).json({
        message: 'Notification sent to all users and drivers successfully',
        totalCount: allNotifications.length,
        usersCount: users.length,
        driversCount: drivers.length
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  };

// Get All Notifications
export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Notifications fetched successfully',
      count: notifications.length,
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Notifications By User
export const getNotificationsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'User notifications fetched successfully',
      count: notifications.length,
      unreadCount: notifications.filter(n => !n.isRead).length,
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Mark Notification as Read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete Notification
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndDelete(id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.status(200).json({ message: 'Notification deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete All Notifications By User
export const deleteAllNotificationsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await Notification.deleteMany({ userId });

    res.status(200).json({
      message: 'All notifications deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete All Notifications (Admin)
export const deleteAllNotifications = async (req, res) => {
  try {
    const result = await Notification.deleteMany({});

    res.status(200).json({
      message: 'All notifications deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Send Notification to Driver
export const sendNotificationToDriver = async (req, res) => {
  try {
    const { driverId, title, message } = req.body;

    if (!driverId || !title || !message) {
      return res.status(400).json({ message: 'driverId, title and message are required' });
    }

    const notification = new Notification({
      driverId,
      title,
      message,
      type: 'ride'
    });

    await notification.save();

    res.status(201).json({
      message: 'Notification sent to driver successfully',
      notification
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Send Notification to All Drivers
export const sendNotificationToAllDrivers = async (req, res) => {
  try {
    const { title, message, type } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'title and message are required' });
    }

    const drivers = await Driver.find().select('_id');
    
    const notifications = drivers.map(driver => ({
      driverId: driver._id,
      title,
      message,
      type: type || 'system'
    }));

    await Notification.insertMany(notifications);

    res.status(201).json({
      message: 'Notification sent to all drivers successfully',
      count: notifications.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Notifications By Driver
export const getNotificationsByDriver = async (req, res) => {
  try {
    const { driverId } = req.params;

    const notifications = await Notification.find({ driverId })
      .populate('orderId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Driver notifications fetched successfully',
      count: notifications.length,
      unreadCount: notifications.filter(n => !n.isRead).length,
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
