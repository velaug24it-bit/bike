const mongoose = require('mongoose');
const Product = require('../models/Product');
const Brand = require('../models/Brand');

function makeSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatPriceDisplay(price, explicitDisplay) {
  if (explicitDisplay && explicitDisplay.trim()) {
    return explicitDisplay.trim();
  }
  if (typeof price === 'number' && !Number.isNaN(price) && price > 0) {
    return `₹${price.toLocaleString('en-IN')}`;
  }
  return 'Contact for Price';
}

function matchesProductFilters(product, { batteryType, minPrice, maxPrice, search }) {
  if (search) {
    const q = search.toLowerCase();
    const matchName = (product.modelName || '').toLowerCase().includes(q);
    const matchDesc = (product.description || '').toLowerCase().includes(q);
    const matchBattery = (product.batteryType || '').toLowerCase().includes(q);
    if (!matchName && !matchDesc && !matchBattery) {
      return false;
    }
  }

  if (batteryType && batteryType.toLowerCase() !== 'all') {
    const bt = batteryType.toLowerCase();
    const topMatch = (product.batteryType || '').toLowerCase().includes(bt);
    const variantMatch = (product.variants || []).some((v) =>
      (v.batteryType || '').toLowerCase().includes(bt)
    );
    if (!topMatch && !variantMatch) {
      return false;
    }
  }

  const hasMin = minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice));
  const hasMax = maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice));

  if (hasMin || hasMax) {
    const minVal = hasMin ? Number(minPrice) : 0;
    const maxVal = hasMax ? Number(maxPrice) : Number.MAX_SAFE_INTEGER;

    const candidatePrices = [];
    if (typeof product.price === 'number') {
      candidatePrices.push(product.price);
    }
    if (Array.isArray(product.variants)) {
      product.variants.forEach((v) => {
        if (typeof v.price === 'number') {
          candidatePrices.push(v.price);
        }
      });
    }

    if (candidatePrices.length === 0) {
      return false;
    }

    const anyInRange = candidatePrices.some((p) => p >= minVal && p <= maxVal);
    if (!anyInRange) {
      return false;
    }
  }

  return true;
}

async function getProducts(req, res, next) {
  try {
    const {
      brandId,
      brandSlug,
      batteryType,
      minPrice,
      maxPrice,
      search,
      includeUnavailable,
    } = req.query;

    const filter = {};
    if (includeUnavailable !== 'true') {
      filter.available = true;
    }

    if (brandId) {
      if (!mongoose.Types.ObjectId.isValid(brandId)) {
        return res.status(400).json({ success: false, message: 'Invalid brandId' });
      }
      filter.brandId = brandId;
    } else if (brandSlug) {
      const brand = await Brand.findOne({ slug: brandSlug.toLowerCase() }).lean();
      if (!brand) {
        return res.status(200).json({ success: true, data: [] });
      }
      filter.brandId = brand._id;
    }

    const products = await Product.find(filter)
      .populate('brandId', 'name slug logo tagline warrantyInfo additionalCharges')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const filtered = products.filter((p) =>
      matchesProductFilters(p, { batteryType, minPrice, maxPrice, search })
    );

    res.status(200).json({ success: true, data: filtered });
  } catch (error) {
    next(error);
  }
}

async function getProductsByBrand(req, res, next) {
  try {
    const { brandId } = req.params;
    const { batteryType, minPrice, maxPrice, search, includeUnavailable } = req.query;

    const brandQuery = mongoose.Types.ObjectId.isValid(brandId)
      ? { $or: [{ _id: brandId }, { slug: brandId.toLowerCase() }] }
      : { slug: brandId.toLowerCase() };

    const brand = await Brand.findOne(brandQuery).lean();
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    const filter = { brandId: brand._id };
    if (includeUnavailable !== 'true') {
      filter.available = true;
    }

    const products = await Product.find(filter)
      .populate('brandId', 'name slug logo tagline warrantyInfo additionalCharges')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const filtered = products.filter((p) =>
      matchesProductFilters(p, { batteryType, minPrice, maxPrice, search })
    );

    res.status(200).json({ success: true, brand, data: filtered });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id.toLowerCase() }] }
      : { slug: id.toLowerCase() };

    const product = await Product.findOne(query)
      .populate('brandId', 'name slug logo tagline warrantyInfo additionalCharges')
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      brandId,
      modelName,
      slug,
      description,
      price,
      priceDisplay,
      batteryType,
      batteryCapacity,
      motorPower,
      mileage,
      chargingInfo,
      warranty,
      colors,
      images,
      images360,
      features,
      variants,
      additionalCharges,
      isRtoRequired,
      available,
      displayOrder,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(brandId)) {
      return res.status(400).json({ success: false, message: 'Valid brandId is required' });
    }

    const brand = await Brand.findById(brandId);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Referenced brand not found' });
    }

    const parsedPrice =
      price === null || price === '' || price === undefined ? null : Number(price);

    const computedSlug = makeSlug(slug || `${brand.slug}-${modelName}-${Date.now().toString().slice(-4)}`);

    const normalizedVariants = Array.isArray(variants)
      ? variants.map((v) => {
          const vPrice = v.price === null || v.price === '' || v.price === undefined ? null : Number(v.price);
          return {
            ...v,
            price: vPrice,
            priceDisplay: formatPriceDisplay(vPrice, v.priceDisplay),
          };
        })
      : [];

    const product = await Product.create({
      brandId: brand._id,
      modelName: modelName.trim(),
      slug: computedSlug,
      description: description || '',
      price: parsedPrice,
      priceDisplay: formatPriceDisplay(parsedPrice, priceDisplay),
      batteryType: batteryType || '',
      batteryCapacity: batteryCapacity || '',
      motorPower: motorPower || '',
      mileage: mileage || '',
      chargingInfo: chargingInfo || '',
      warranty: warranty || '',
      colors: Array.isArray(colors) ? colors : [],
      images: Array.isArray(images) ? images : [],
      images360: Array.isArray(images360) ? images360 : [],
      features: Array.isArray(features) ? features : [],
      variants: normalizedVariants,
      additionalCharges: Array.isArray(additionalCharges) ? additionalCharges : [],
      isRtoRequired: Boolean(isRtoRequired),
      available: typeof available === 'boolean' ? available : true,
      displayOrder: typeof displayOrder === 'number' ? displayOrder : 0,
    });

    const populated = await Product.findById(product._id).populate('brandId', 'name slug logo').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const fields = [
      'brandId',
      'modelName',
      'description',
      'batteryType',
      'batteryCapacity',
      'motorPower',
      'mileage',
      'chargingInfo',
      'warranty',
      'colors',
      'images',
      'images360',
      'features',
      'additionalCharges',
      'isRtoRequired',
      'available',
      'displayOrder',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.price !== undefined) {
      product.price =
        req.body.price === null || req.body.price === '' ? null : Number(req.body.price);
    }

    if (req.body.priceDisplay !== undefined || req.body.price !== undefined) {
      product.priceDisplay = formatPriceDisplay(product.price, req.body.priceDisplay);
    }

    if (Array.isArray(req.body.variants)) {
      product.variants = req.body.variants.map((v) => {
        const vPrice = v.price === null || v.price === '' || v.price === undefined ? null : Number(v.price);
        return {
          ...v,
          price: vPrice,
          priceDisplay: formatPriceDisplay(vPrice, v.priceDisplay),
        };
      });
    }

    if (req.body.slug !== undefined && req.body.slug.trim()) {
      product.slug = makeSlug(req.body.slug);
    }

    await product.save();
    const populated = await Product.findById(product._id)
      .populate('brandId', 'name slug logo tagline warrantyInfo additionalCharges')
      .lean();
    res.status(200).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProductsByBrand,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

