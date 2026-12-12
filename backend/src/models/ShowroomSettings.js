const mongoose = require('mongoose');

const showroomChargeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    appliesTo: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const showroomSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    showroomName: {
      type: String,
      required: true,
      trim: true,
      default: 'NEW INDIA MOTORS',
    },
    subtitle: {
      type: String,
      trim: true,
      default: 'Sales | Service | Spares',
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Ride Smart... Live Better...',
    },
    address: {
      type: String,
      trim: true,
      default: 'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.',
    },
    shortAddress: {
      type: String,
      trim: true,
      default: 'South Raja Street, Chennimalai, Erode, Tamil Nadu – 638051',
    },
    phonePrimary: {
      type: String,
      trim: true,
      default: '98657 50184',
    },
    phoneSecondary: {
      type: String,
      trim: true,
      default: '97860 00515',
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '919865750184',
    },
    email: {
      type: String,
      trim: true,
      default: 'newindiamotors2026@gmail.com',
    },
    businessHours: {
      type: String,
      trim: true,
      default: '',
    },
    googleMapsUrl: {
      type: String,
      trim: true,
      default:
        'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India',
    },
    googleMapsEmbedUrl: {
      type: String,
      trim: true,
      default:
        'https://maps.google.com/maps?q=South%20Raja%20Street%20Chennimalai%20638051%20Tamil%20Nadu%20India&t=&z=16&ie=UTF8&iwloc=&output=embed',
    },
    socialLinks: {
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
    },
    additionalCharges: {
      type: [showroomChargeSchema],
      default: [
        { label: 'Mandatory Fittings', amount: 2500, appliesTo: 'Warivo' },
        { label: 'Extra Fittings', amount: 3500, appliesTo: 'Warivo' },
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShowroomSettings', showroomSettingsSchema);

