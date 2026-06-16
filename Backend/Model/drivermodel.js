import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  name: {
    type: String
  },
  phone: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String
  },
  vehicleType: {
    type: String
  },
  licence: {
    type: String
  },
  puc: {
    type: String
  },
  vehicleNumber: {
    type: String
  },
  rcBook: {
    type: String
  },
  adharCard: {
    type: String
  },
  address: {
    type: String
  },
  profileImage: {
    type: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  adminVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String
  },
  otpExpiry: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'accepted'],
    default: 'pending'
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Driver', driverSchema);
