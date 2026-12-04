const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    batteryType: { type: String, trim: true, default: '' },
    batteryCapacity: { type: String, trim: true, default: '' },
    motorPower: { type: String, trim: true, default: '' },
    mileage: { type: String, trim: true, default: '' },
    price: { type: Number, default: null },
    priceDisplay: { type: String, trim: true, default: 'Contact for Price' },
    warranty: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const chargeItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: true,
      index: true,
    },
    modelName: {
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
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      default: null,
    },
    priceDisplay: {
      type: String,
      trim: true,
      default: 'Contact for Price',
    },
    batteryType: {
      type: String,
      trim: true,
      default: '',
    },
    batteryCapacity: {
      type: String,
      trim: true,
      default: '',
    },
    motorPower: {
      type: String,
      trim: true,
      default: '',
    },
    mileage: {
      type: String,
      trim: true,
      default: '',
    },
    chargingInfo: {
      type: String,
      trim: true,
      default: '',
    },
    warranty: {
      type: String,
      trim: true,
      default: '',
    },
    colors: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    images360: {
      type: [String],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    additionalCharges: {
      type: [chargeItemSchema],
      default: [],
    },
    isRtoRequired: {
      type: Boolean,
      default: false,
    },
    available: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ brandId: 1, displayOrder: 1 });

module.exports = mongoose.model('Product', productSchema);

