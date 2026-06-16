import Driver from '../Model/drivermodel.js';
import Order from '../Model/ordermodel.js';
import Notification from '../Model/notificationmodel.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

// Send OTP
export const sendDriverOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    let driver = await Driver.findOne({ phone });

    if (!driver) {
      driver = new Driver({ phone });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    driver.otp = otp;
    driver.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await driver.save();

    console.log("Driver OTP:", otp);

    return res.status(200).json({
      message: "OTP sent successfully",
      otp,
      driverId: driver._id
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Verify OTP
export const verifyDriverOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!otp || !phone) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    const driver = await Driver.findOne({ phone });

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (!driver.otp || !driver.otpExpiry) {
      return res.status(400).json({ message: 'No OTP found. Please request a new one' });
    }

    if (driver.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    if (driver.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    driver.otp = undefined;
    driver.otpExpiry = undefined;

    await driver.save();

    const token = jwt.sign(
      { id: driver._id, phone: driver.phone, role: 'driver' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    res.status(200).json({
      message: 'OTP verified successfully',
      token,
      isRegistered: driver.name && driver.email ? true : false,
      driver: {
        id: driver._id,
        name: driver.name,
        phone: driver.phone,
        isVerified: driver.isVerified,
        adminVerified: driver.adminVerified,
        status: driver.status
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Register Driver
export const registerDriver = async (req, res) => {
  try {
    const { name, email, phone, vehicleType, vehicleNumber, address ,puc } = req.body;

    if (!name || !email || !phone || !vehicleType || !vehicleNumber) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const driver = await Driver.findOne({ phone });
    if (!driver) {
      return res.status(404).json({ message: 'Phone not verified. Please verify OTP first' });
    }

    if (driver.name || driver.email) {
      return res.status(400).json({ message: 'Driver already registered' });
    }

    const files = req.files || {};
    const baseUrl = 'http://192.168.29.245:4000/upload';

    driver.name = name;
    driver.email = email;
    driver.vehicleType = vehicleType;
    driver.vehicleNumber = vehicleNumber;
    driver.address = address;
    driver.licence = files.licence ? `${baseUrl}/${files.licence[0].filename}` : null;
    driver.rcBook = files.rcBook ? `${baseUrl}/${files.rcBook[0].filename}` : null;
    driver.adharCard = files.adharCard ? `${baseUrl}/${files.adharCard[0].filename}` : null;
    driver.profileImage = files.profileImage ? `${baseUrl}/${files.profileImage[0].filename}` : null;
    driver.puc = files.puc ? `${baseUrl}/${files.puc[0].filename}` : null;

    driver.isVerified = true;
    driver.status = 'pending';

    await driver.save();

    // Create notification for admin
    await Notification.create({
      title: 'New Driver Registered',
      message: `New driver ${name} registered and waiting for approval`,
      type: 'system'
    });

    const token = jwt.sign(
      { id: driver._id, email: driver.email, role: 'driver' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'Driver registered successfully. Waiting for admin approval',
      token,
      driver
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Driver Profile
export const getDriverProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const profile = await Driver.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'driverId',
          as: 'rides'
        }
      },
      {
        $project: {
          otp: 0,
          otpExpiry: 0
        }
      },
      {
        $addFields: {
          totalRides: { $size: '$rides' },
          totalEarnings: { $sum: '$rides.totalFare' },
          completedRides: {
            $size: {
              $filter: {
                input: '$rides',
                as: 'ride',
                cond: { $eq: ['$$ride.status', 'completed'] }
              }
            }
          }
        }
      }
    ]);

    if (!profile || profile.length === 0) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.status(200).json({
      message: 'Profile fetched successfully',
      profile: profile[0]
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Driver Ride History
export const getDriverRideHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const rides = await Order.find({ driverId: id })
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Ride history fetched successfully',
      count: rides.length,
      rides
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Accept Ride
export const acceptRide = async (req, res) => {
  try {
    const { orderId, driverId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.driverId) {
      return res.status(400).json({ message: 'Ride already accepted by another driver' });
    }

    const driver = await Driver.findById(driverId);
    if (!driver.adminVerified || driver.status !== 'approved') {
      return res.status(403).json({ message: 'Your profile is not verified by admin' });
    }

    order.driverId = driverId;
    order.status = 'accepted';
    await order.save();

    res.status(200).json({
      message: 'Ride accepted successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reject Ride
export const rejectRide = async (req, res) => {
  try {
    const { orderId, driverId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'accepted' && order.driverId) {
      return res.status(400).json({ message: 'Cannot reject. Ride already accepted' });
    }

    res.status(200).json({
      message: 'Ride rejected successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get All Drivers (Admin)
export const getAllDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().select('-otp -otpExpiry');

    res.status(200).json({
      message: 'Drivers fetched successfully',
      count: drivers.length,
      drivers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Pending Drivers (Admin)
export const getPendingDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ adminVerified: false, status: 'pending' }).select('-otp -otpExpiry');

    res.status(200).json({
      message: 'Pending drivers fetched successfully',
      count: drivers.length,
      drivers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};





// Verify Driver by Admin
export const verifyDriverByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const driver = await Driver.findById(id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    driver.adminVerified = status === 'approved';
    driver.status = status;

    await driver.save();

    res.status(200).json({
      message: `Driver ${status} successfully`,
      driver
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update Driver
export const updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, vehicleType, vehicleNumber, address } = req.body;

    const driver = await Driver.findById(id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (name) driver.name = name;
    if (email) driver.email = email;
    if (vehicleType) driver.vehicleType = vehicleType;
    if (vehicleNumber) driver.vehicleNumber = vehicleNumber;
    if (address) driver.address = address;

    await driver.save();

    res.status(200).json({
      message: 'Driver updated successfully',
      driver
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
