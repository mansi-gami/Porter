import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  baseFare: {
    type: Number,
    required: true
  },
  perKmRate: {
    type: Number,
    required: true
  },
  capacity: {
    type: String
  },
  image: {
    type: String
  },
  maxWeight: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  commissionPercent: {
  type: Number,
  default: 20
}
}, {
  timestamps: true
});

export default mongoose.model('Vehicle', vehicleSchema);
