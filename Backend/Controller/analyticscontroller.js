import User from '../Model/usermodel.js';
import Driver from '../Model/drivermodel.js';
import Vehicle from '../Model/vehiclemodel.js';
import Order from '../Model/ordermodel.js';
import ReferEarn from '../Model/referearnmodel.js';

// Get Dashboard Analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDrivers = await Driver.countDocuments();
    const totalVehicles = await Vehicle.countDocuments();
    const totalOrders = await Order.countDocuments();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });

    const totalEarningsResult = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalFare' } } }
    ]);
    const totalEarnings = totalEarningsResult[0]?.total || 0;

    const totalReferrals = await ReferEarn.aggregate([
      { $group: { _id: null, total: { $sum: '$totalReferrals' } } }
    ]);
    const totalReferCount = totalReferrals[0]?.total || 0;

    res.status(200).json({
      message: 'Dashboard analytics fetched successfully',
      analytics: {
        totalUsers,
        totalDrivers,
        totalVehicles,
        totalOrders,
        todaysOrders,
        totalEarnings,
        totalReferrals: totalReferCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Revenue Analytics (Last 7 days)
export const getRevenueAnalytics = async (req, res) => {
  try {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const revenueData = await Order.aggregate([
      { $match: { createdAt: { $gte: last7Days } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalFare' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      message: 'Revenue analytics fetched successfully',
      revenueData
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Daily Bookings Chart (Last 7 days)
export const getDailyBookings = async (req, res) => {
  try {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const bookingsData = await Order.aggregate([
      { $match: { createdAt: { $gte: last7Days } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      message: 'Daily bookings fetched successfully',
      bookingsData
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
