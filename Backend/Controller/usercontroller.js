import User from '../Model/usermodel.js';
import Order from '../Model/ordermodel.js';
import { AddressHistory } from '../Model/addressmodel.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Notification from '../Model/notificationmodel.js';


// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};


// Register User


// Send OTP
export const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    let user = await User.findOne({ phone });

    if (!user) {
      user = new User({ phone });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    console.log("OTP:", otp);

    return res.status(200).json({
      message: "OTP sent successfully",
      otp,
      userId: user._id
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


// Verify OTP
export const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!otp) {
      return res.status(400).json({ message: 'OTP is required' });
    }

    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ message: 'No OTP found. Please request a new one' });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    user.otp = undefined;
    user.otpExpiry = undefined;

    await user.save();

    const token = jwt.sign(
      { id: user._id, phone: user.phone, role: 'user' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    res.status(200).json({
      message: 'OTP verified successfully',
      token,
      isRegistered: user.name && user.email ? true : false,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


export const registerUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email and phone are required' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: 'Phone not verified. Please verify OTP first' });
    }

    if (user.name || user.email) {
      return res.status(400).json({ message: 'User already registered' });
    }

    const imagePath = req.file 
      ? `http://192.168.29.245:4000/upload/${req.file.filename}` 
      : null;

    user.name = name;
    user.email = email;
    user.image = imagePath;
    user.isVerified = true;

    await user.save();

    // Create notification for admin
    await Notification.create({
      title: 'New User Registered',
      message: `New user ${name} registered successfully`,
      type: 'system'
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: 'user' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Update User
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body || {};

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (req.file) user.image = `http://192.168.29.245:4000/upload/${req.file.filename}`;

    await user.save();

    res.status(200).json({ 
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Delete User
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' ,user});
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get All Users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -otp -otpExpiry');
    
    res.status(200).json({ 
      message: 'Users fetched successfully',
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get User By ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password -otp -otpExpiry');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ 
      message: 'User fetched successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get User Profile
export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const profile = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'userId',
          as: 'orders'
        }
      },
      {
        $lookup: {
          from: 'addresshistories',
          localField: '_id',
          foreignField: 'userId',
          as: 'addresses'
        }
      },
      {
        $lookup: {
          from: 'referearns',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$referrerId', '$$userId'] } } },
            {
              $lookup: {
                from: 'users',
                localField: 'referredUsers.userId',
                foreignField: '_id',
                as: 'referredUsersInfo'
              }
            },
            {
              $addFields: {
                referredUsers: {
                  $map: {
                    input: '$referredUsers',
                    as: 'ru',
                    in: {
                      $mergeObjects: [
                        '$$ru',
                        {
                          userId: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: '$referredUsersInfo',
                                  as: 'u',
                                  cond: { $eq: ['$$u._id', '$$ru.userId'] }
                                }
                              },
                              0
                            ]
                          }
                        }
                      ]
                    }
                  }
                }
              }
            },
            { $project: { referredUsersInfo: 0 } }
          ],
          as: 'referData'
        }
      },
      {
        $project: {
          password: 0,
          otp: 0,
          otpExpiry: 0,
          'orders.userId': 0
        }
      },
      {
        $addFields: {
          totalOrders: { $size: '$orders' },
          totalIncome: { $sum: '$orders.totalFare' },
          addresses: {
            $sortArray: { input: '$addresses', sortBy: { lastUsedAt: -1 } }
          },
          orders: {
            $sortArray: { input: '$orders', sortBy: { createdAt: -1 } }
          },
          referInfo: {
            $cond: {
              if: { $gt: [{ $size: '$referData' }, 0] },
              then: { $arrayElemAt: ['$referData', 0] },
              else: null
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'referInfo.referredUsers.userId',
          foreignField: '_id',
          as: 'referredUsersInfo'
        }
      },
      {
        $addFields: {
          referInfo: {
            $cond: {
              if: { $ne: ['$referInfo', null] },
              then: {
                $mergeObjects: [
                  '$referInfo',
                  {
                    referredUsers: {
                      $map: {
                        input: { $ifNull: ['$referInfo.referredUsers', []] },
                        as: 'ru',
                        in: {
                          $mergeObjects: [
                            '$$ru',
                            {
                              user: {
                                $arrayElemAt: [
                                  {
                                    $filter: {
                                      input: '$referredUsersInfo',
                                      as: 'u',
                                      cond: { $eq: ['$$u._id', '$$ru.userId'] }
                                    }
                                  },
                                  0
                                ]
                              }
                            }
                          ]
                        }
                      }
                    }
                  }
                ]
              },
              else: null
            }
          }
        }
      },
      {
        $lookup: {
          from: 'drivers',
          localField: 'orders.driverId',
          foreignField: '_id',
          as: 'driversInfo'
        }
      },
      {
        $lookup: {
          from: 'vehicles',
          localField: 'orders.vehicleId',
          foreignField: '_id',
          as: 'vehiclesInfo'
        }
      },
      {
        $addFields: {
          orders: {
            $map: {
              input: '$orders',
              as: 'order',
              in: {
                $mergeObjects: [
                  '$$order',
                  {
                    driver: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$driversInfo',
                            as: 'd',
                            cond: { $eq: ['$$d._id', '$$order.driverId'] }
                          }
                        },
                        0
                      ]
                    },
                    vehicle: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$vehiclesInfo',
                            as: 'v',
                            cond: { $eq: ['$$v._id', '$$order.vehicleId'] }
                          }
                        },
                        0
                      ]
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        $project: {
          referData: 0,
          referredUsersInfo: 0,
          driversInfo: 0,
          vehiclesInfo: 0,
          'orders.driver.password': 0,
          'orders.driver.otp': 0,
          'orders.driver.otpExpiry': 0,
          'referInfo.referredUsers.user.password': 0,
          'referInfo.referredUsers.user.otp': 0,
          'referInfo.referredUsers.user.otpExpiry': 0
        }
      }
    ]);

    if (!profile || profile.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

res.status(200).json({
      message: 'Profile fetched successfully',
      profile: profile[0]
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get User Ride History
export const getUserRideHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const rides = await Order.find({ userId: id })
      .populate('driverId', 'name phone vehicleType vehicleNumber')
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

