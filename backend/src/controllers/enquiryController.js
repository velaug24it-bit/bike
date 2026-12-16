const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const ShowroomSettings = require('../models/ShowroomSettings');
const { sendEnquiryNotification } = require('../services/emailService');

async function createEnquiry(req, res, next) {
  try {
    const { customerName, phone, email, brandId, productId, selectedVariant, message } = req.body;

    const validBrandId = brandId && mongoose.Types.ObjectId.isValid(brandId) ? brandId : null;
    const validProductId =
      productId && mongoose.Types.ObjectId.isValid(productId) ? productId : null;

    const enquiry = await Enquiry.create({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : '',
      brandId: validBrandId,
      productId: validProductId,
      selectedVariant: selectedVariant ? selectedVariant.trim() : '',
      message: message ? message.trim() : '',
    });

    const [brandDoc, productDoc, showroomDoc] = await Promise.all([
      validBrandId ? Brand.findById(validBrandId).select('name').lean() : null,
      validProductId ? Product.findById(validProductId).select('modelName').lean() : null,
      ShowroomSettings.findOne({ singletonKey: 'primary' }).select('email').lean(),
    ]);

    const emailResult = await Promise.race([
      sendEnquiryNotification({
        enquiry,
        brandName: brandDoc?.name || '',
        productName: productDoc?.modelName || '',
        toEmail: showroomDoc?.email || '',
      }),
      new Promise((resolve) =>
        setTimeout(() => resolve({ sent: false, reason: 'Email delivery timed out' }), 8000)
      ),
    ]);

    res.status(201).json({
      success: true,
      emailSent: emailResult.sent,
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
