const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');

async function createEnquiry(req, res, next) {
  try {
    const { customerName, phone, email, brandId, productId, selectedVariant, message } = req.body;

    const enquiry = await Enquiry.create({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : '',
      brandId: brandId && mongoose.Types.ObjectId.isValid(brandId) ? brandId : null,
      productId: productId && mongoose.Types.ObjectId.isValid(productId) ? productId : null,
      selectedVariant: selectedVariant ? selectedVariant.trim() : '',
      message: message ? message.trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully. Our showroom team will contact you soon.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
}

async function getEnquiries(req, res, next) {
  try {
    const enquiries = await Enquiry.find()
      .populate('brandId', 'name slug')
      .populate('productId', 'modelName slug priceDisplay')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, data: enquiries });
  } catch (error) {
    next(error);
  }
}

async function updateEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }
    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
}

module.exports = { createEnquiry, getEnquiries, updateEnquiryStatus };

