const mongoose = require('mongoose');
const Brand = require('../models/Brand');
const Product = require('../models/Product');

function makeSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getBrandProductStatsMap() {
  const products = await Product.find({ available: true })
    .select('brandId price variants.price')
    .lean();

  const statsMap = new Map();

  for (const prod of products) {
    const key = prod.brandId.toString();
    if (!statsMap.has(key)) {
      statsMap.set(key, { count: 0, minPrice: null });
    }
    const entry = statsMap.get(key);
    entry.count += 1;

    const candidatePrices = [];
    if (typeof prod.price === 'number' && prod.price > 0) {
      candidatePrices.push(prod.price);
    }
    if (Array.isArray(prod.variants)) {
      for (const v of prod.variants) {
        if (typeof v.price === 'number' && v.price > 0) {
          candidatePrices.push(v.price);
        }
      }
    }

    for (const p of candidatePrices) {
      if (entry.minPrice === null || p < entry.minPrice) {
        entry.minPrice = p;
      }
    }
  }

  return statsMap;
}

async function getBrands(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { active: true };

    const brands = await Brand.find(filter).sort({ slotOrder: 1, createdAt: 1 }).lean();
    const statsMap = await getBrandProductStatsMap();

    const enriched = brands.map((brand) => {
      const stats = statsMap.get(brand._id.toString()) || { count: 0, minPrice: null };
      return {
        ...brand,
        modelCount: stats.count,
        startingPrice: stats.minPrice,
        startingPriceDisplay:
          stats.minPrice !== null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : 'Contact for Price',
      };
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
}

async function getBrandById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id.toLowerCase() }] }
      : { slug: id.toLowerCase() };

    const brand = await Brand.findOne(query).lean();
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    const statsMap = await getBrandProductStatsMap();
    const stats = statsMap.get(brand._id.toString()) || { count: 0, minPrice: null };

    res.status(200).json({
      success: true,
      data: {
        ...brand,
        modelCount: stats.count,
        startingPrice: stats.minPrice,
        startingPriceDisplay:
          stats.minPrice !== null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : 'Contact for Price',
      },
    });
  } catch (error) {
    next(error);
  }
}

async function createBrand(req, res, next) {
  try {
    const {
      name,
      slug,
      slotOrder,
      isConfigured,
      active,
      logo,
      image,
      bannerImage,
      tagline,
      description,
      warrantyInfo,
      additionalCharges,
    } = req.body;

    const computedSlug = makeSlug(slug || name);
    if (!computedSlug) {
      return res.status(400).json({ success: false, message: 'Valid brand name or slug is required' });
    }

    const brand = await Brand.create({
      name: name.trim(),
      slug: computedSlug,
      slotOrder: typeof slotOrder === 'number' ? slotOrder : 10,
      isConfigured: typeof isConfigured === 'boolean' ? isConfigured : true,
      active: typeof active === 'boolean' ? active : true,
      logo: logo || '',
      image: image || '',
      bannerImage: bannerImage || '',
      tagline: tagline || '',
      description: description || '',
      warrantyInfo: Array.isArray(warrantyInfo) ? warrantyInfo : [],
      additionalCharges: Array.isArray(additionalCharges) ? additionalCharges : [],
    });

    res.status(201).json({ success: true, data: brand });
  } catch (error) {
    next(error);
  }
}

async function updateBrand(req, res, next) {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    const updatableFields = [
      'name',
      'slotOrder',
      'isConfigured',
      'active',
      'logo',
      'image',
      'bannerImage',
      'tagline',
      'description',
      'warrantyInfo',
      'additionalCharges',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        brand[field] = req.body[field];
      }
    });

    if (req.body.slug !== undefined && req.body.slug.trim()) {
      brand.slug = makeSlug(req.body.slug);
    }

    await brand.save();
    const modelCount = await Product.countDocuments({ brandId: brand._id, available: true });
    res.status(200).json({ success: true, data: { ...brand.toObject(), modelCount } });
  } catch (error) {
    next(error);
  }
}

async function deleteBrand(req, res, next) {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    await Product.deleteMany({ brandId: brand._id });
    await Brand.findByIdAndDelete(brand._id);

    res.status(200).json({ success: true, message: 'Brand and its models deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
