import Order from '../Model/ordermodel.js';
import Vehicle from '../Model/vehiclemodel.js';
import Settings from '../Model/settingsmodel.js';
import Notification from '../Model/notificationmodel.js';
import User from '../Model/usermodel.js';
import Driver from '../Model/drivermodel.js';
import mongoose from 'mongoose';

// Create Order
export const createOrder = async (req, res) => {
  try {
    const {
      userId,
      vehicleId,
      pickupLocation,
      dropLocation,
      distance,

      // ⭐ new fields
      pickupDateTime,
      loadType,
      weight,
      loadDimension,
      fragileItem,
      specialInstruction,
      contactInfo,
    } = req.body;

    if (!userId || !vehicleId || !distance) {
      return res.status(400).json({
        message: "userId, vehicleId and distance are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: "Invalid vehicleId format" });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const settings = await Settings.findOne();

    const surgeMultiplier = settings?.surgeMultiplier || 1;
    const platformFee = settings?.platformFee || 20;
    const commissionPercent =
      vehicle.commissionPercent || settings?.commissionPercent || 20;

    const baseFare =
      Number(vehicle.baseFare) + Number(vehicle.perKmRate) * Number(distance);

    const surgedFare = baseFare * surgeMultiplier;
    const commissionAmount = (surgedFare * commissionPercent) / 100;
    const totalFare = surgedFare + platformFee;
    const adminCommission = commissionAmount + platformFee;
    const driverAmount = totalFare - adminCommission;

    const order = new Order({
      userId,
      vehicleId,

      vehicleSnapshot: {
        name: vehicle.name,
        baseFare: vehicle.baseFare,
        perKmRate: vehicle.perKmRate,
        capacity: vehicle.capacity,
        image: vehicle.image,
        maxWeight: vehicle.maxWeight,
        isActive: vehicle.isActive,
      },

      pickupLocation,
      dropLocation,
      distance: Number(distance),

      // ⭐ new fields save
      pickupDateTime,
      loadType,
      weight,
      loadDimension,
      fragileItem,
      specialInstruction,
      contactInfo,

      baseFare,
      surgeMultiplier,
      platformFee,
      commissionPercent,
      totalFare,
      adminCommission,
      driverAmount,
    });

    await order.save();

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};




// Get All Orders
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name phone email')
      .populate('vehicleId', 'name')
      .populate('driverId', 'name phone email vehicleType vehicleNumber');

    res.status(200).json({
      message: 'Orders fetched successfully',
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};






// Get Order By ID
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('userId', 'name phone email')
      .populate('vehicleId', 'name')
      .populate('driverId', 'name phone email vehicleType vehicleNumber');
      
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({
      message: 'Order fetched successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};






// Update Order Status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};





// Delete Order
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByIdAndDelete(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({ message: 'Order deleted successfully' ,order});
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Confirm Order
export const confirmOrder = async (req, res) => {
  try {
    const { 
      userId, vehicleId, pickupLocation, dropLocation, distance,
      pickupDateTime, loadType, weight, loadDimension, fragileItem,
      specialInstruction, contactInfo
    } = req.body;

    if (!userId || !vehicleId || !distance || !pickupDateTime || !contactInfo) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: 'Invalid vehicleId format' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (!vehicle.baseFare || !vehicle.perKmRate) {
      return res.status(400).json({ message: 'Vehicle pricing information is missing' });
    }

    const settings = await Settings.findOne();
    const surgeMultiplier = settings?.surgeMultiplier || 1;
    const platformFee = settings?.platformFee || 20;
    const commissionPercent = vehicle.commissionPercent || settings?.commissionPercent || 20;

    const baseFare = Number(vehicle.baseFare) + (Number(vehicle.perKmRate) * Number(distance));
    const totalFare = (baseFare * surgeMultiplier) + platformFee;
    const adminCommission = (totalFare * commissionPercent) / 100;
    const driverAmount = totalFare - adminCommission;

    if (isNaN(totalFare)) {
      return res.status(400).json({ message: 'Invalid fare calculation' });
    }

    const order = new Order({
      userId,
      vehicleId,
      vehicleSnapshot: {
        name: vehicle.name,
        baseFare: vehicle.baseFare,
        perKmRate: vehicle.perKmRate,
        capacity: vehicle.capacity,
        image: vehicle.image,
        maxWeight: vehicle.maxWeight,
        isActive: vehicle.isActive
      },
      pickupLocation,
      dropLocation,
      distance: Number(distance),
      totalFare,
      commissionPercent,
      adminCommission,
      driverAmount,
      platformFee,
      surgeMultiplier,
      pickupDateTime,
      loadType,
      weight,
      loadDimension,
      fragileItem,
      specialInstruction,
      contactInfo,
      status: 'pending'
    });

    await order.save();

    const user = await User.findById(userId);

    // Create notification for admin
    await Notification.create({
      title: 'New Order Confirmed',
      message: `${user.name} confirmed order #${order._id.toString().slice(-6)} for ${vehicle.name}`,
      type: 'order'
    });

    // Create notification for user
    await Notification.create({
      userId,
      title: 'Order Confirmed',
      message: `Your order for ${vehicle.name} has been confirmed successfully`,
      type: 'order',
      orderId: order._id
    });

    res.status(201).json({
      message: 'Order confirmed successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


export const getAdminEarning = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name phone')
      .populate('vehicleId', 'name')
      .populate('driverId', 'name phone email address vehicleType vehicleNumber')
      .sort({ createdAt: -1 });

    const totalAdmin = orders.reduce(
      (sum, o) => sum + (o.adminCommission || 0),
      0
    );

    const driverStats = orders.reduce((acc, order) => {
      if (order.driverId) {
        const driverId = order.driverId._id.toString();
        if (!acc[driverId]) {
          acc[driverId] = {
            driver: order.driverId,
            totalRides: 0,
            totalEarning: 0,
            completedRides: 0
          };
        }
        acc[driverId].totalRides++;
        acc[driverId].totalEarning += order.driverAmount || 0;
        if (order.status === 'completed') acc[driverId].completedRides++;
      }
      return acc;
    }, {});

    res.json({
      totalAdminEarning: totalAdmin,
      totalRides: orders.length,
      completedRides: orders.filter(o => o.status === 'completed').length,
      pendingRides: orders.filter(o => o.status === 'pending').length,
      driverDetails: Object.values(driverStats),
      rides: orders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getDriverEarning = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name phone')
      .populate('driverId', 'name phone')
      .populate('vehicleId', 'name')
      .sort({ createdAt: -1 });

    const totalDriver = orders.reduce(
      (sum, o) => sum + (o.driverAmount || 0),
      0
    );

    const completedOrders = orders.filter(o => o.status === 'completed');
    const completedEarning = completedOrders.reduce(
      (sum, o) => sum + (o.driverAmount || 0),
      0
    );

    res.json({
      totalDriverEarning: totalDriver,
      completedEarning,
      totalRides: orders.length,
      completedRides: completedOrders.length,
      pendingRides: orders.filter(o => o.status === 'pending').length,
      averageEarningPerRide: completedOrders.length > 0 ? (completedEarning / completedOrders.length).toFixed(2) : 0,
      rides: orders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Specific Driver Earning
export const getSpecificDriverEarning = async (req, res) => {
  try {
    const { driverId } = req.params;

    const orders = await Order.find({ driverId })
      .populate('userId', 'name phone')
      .populate('vehicleId', 'name')
      .sort({ createdAt: -1 });

    const totalEarning = orders.reduce(
      (sum, o) => sum + (o.driverAmount || 0),
      0
    );

    const completedOrders = orders.filter(o => o.status === 'completed');
    const completedEarning = completedOrders.reduce(
      (sum, o) => sum + (o.driverAmount || 0),
      0
    );

    res.json({
      totalDriverEarning: totalEarning,
      completedEarning,
      totalRides: orders.length,
      completedRides: completedOrders.length,
      pendingRides: orders.filter(o => o.status === 'pending').length,
      averageEarningPerRide: completedOrders.length > 0 ? (completedEarning / completedOrders.length).toFixed(2) : 0,
      rides: orders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const assignRide = async (req, res) => {
  try {
    const { orderId, driverId } = req.body;

    if (!orderId || !driverId) {
      return res.status(400).json({ message: 'orderId and driverId are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    order.driverId = driverId;
    order.status = 'assigned';
    await order.save();

    driver.isBusy = true;
    await driver.save();

    await Notification.create({
      title: 'Ride Assigned',
      message: `Order #${order._id.toString().slice(-6)} has been assigned to ${driver.name}`,
      type: 'order'
    });

    await Notification.create({
      userId: driver._id,
      title: 'New Ride Assigned',
      message: `You have been assigned order #${order._id.toString().slice(-6)}`,
      type: 'order',
      orderId: order._id
    });

    res.json({ 
      success: true, 
      message: 'Ride assigned successfully',
      order 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};