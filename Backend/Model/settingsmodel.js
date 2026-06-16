import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  commissionPercent: {
    type: Number,
    default: 20
  },
  platformFee: {
    type: Number,
    default: 20
  },
  surgeMultiplier: {
    type: Number,
    default: 1
  },
  driverSubscriptionCommission: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model('Settings', settingsSchema);
