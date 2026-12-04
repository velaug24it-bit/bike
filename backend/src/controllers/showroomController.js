const ShowroomSettings = require('../models/ShowroomSettings');

async function getShowroomSettings(req, res, next) {
  try {
    let settings = await ShowroomSettings.findOne({ singletonKey: 'primary' }).lean();
    if (!settings) {
      settings = await ShowroomSettings.create({ singletonKey: 'primary' });
      settings = settings.toObject();
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

async function updateShowroomSettings(req, res, next) {
  try {
    let settings = await ShowroomSettings.findOne({ singletonKey: 'primary' });
    if (!settings) {
      settings = new ShowroomSettings({ singletonKey: 'primary' });
    }

    const updatable = [
      'showroomName',
      'subtitle',
      'tagline',
      'address',
      'shortAddress',
      'phonePrimary',
      'phoneSecondary',
      'whatsappNumber',
      'email',
      'businessHours',
      'googleMapsUrl',
      'googleMapsEmbedUrl',
      'socialLinks',
      'additionalCharges',
    ];

    updatable.forEach((field) => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

module.exports = { getShowroomSettings, updateShowroomSettings };

