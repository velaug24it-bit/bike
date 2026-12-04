const mongoose = require('mongoose');

const warrantyItemSchema = new mongoose.Schema(
  {
    component: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const chargeItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    slotOrder: {
      type: Number,
      default: 99,
    },
    isConfigured: {
      type: Boolean,
      default: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    logo: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    bannerImage: {
      type: String,
      default: '',
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    warrantyInfo: {
      type: [warrantyItemSchema],
      default: [],
    },
    additionalCharges: {
      type: [chargeItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

brandSchema.index({ slotOrder: 1 });

module.exports = mongoose.model('Brand', brandSchema);

