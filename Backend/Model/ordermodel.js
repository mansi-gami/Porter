import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  vehicleSnapshot: {
    name: String,
    baseFare: Number,
    perKmRate: Number,
    capacity: String,
    image: String,
    maxWeight: String,
    isActive: Boolean
  },
  pickupLocation: {
    type: mongoose.Schema.Types.Mixed
  },
  dropLocation: {
    type: mongoose.Schema.Types.Mixed
  },
  distance: {
    type: Number,
    required: true
  },
  baseFare: {
    type: Number
  },
  totalFare: {
    type: Number,
    required: true
  },
  commissionPercent: {
    type: Number,
    default: 20
  },
  adminCommission: {
    type: Number,
    default: 0
  },
  driverAmount: {
    type: Number,
    default: 0
  },
  platformFee: {
    type: Number,
    default: 0
  },
  surgeMultiplier: {
    type: Number,
    default: 1
  },
  pickupDateTime: {
    type: String
  },
  loadType: {
    type: String
  },
  weight: {
    type: String
  },
  loadDimension: {
    type: String
  },
  fragileItem: {
    type: Boolean,
    default: false
  },
  specialInstruction: {
    type: String
  },
  contactInfo: {
    name: String,
    email: String,
    phone: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'accepted', 'completed', 'cancelled', 'assigned'],
    default: 'pending'
  },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  }
}, {
  timestamps: true
});

export default mongoose.model('Order', orderSchema);
