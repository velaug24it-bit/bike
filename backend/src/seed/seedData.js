const Admin = require('../models/Admin');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const ShowroomSettings = require('../models/ShowroomSettings');

function formatINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return 'Contact for Price';
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

const FRANKLIN_VARIANTS = [
  {
    modelName: 'Franklin Power+ Lead Acid (48V × 32Ah)',
    slug: 'franklin-power-plus-lead-acid-48v-32ah',
    batteryType: 'Lead Acid',
    batteryCapacity: '48V × 32Ah',
    mileage: '50–60 km',
    price: 45000,
    description:
      'Franklin Power+ electric scooter configured with a 48V × 32Ah Lead Acid battery pack delivering 50–60 km claimed riding range.',
    displayOrder: 1,
  },
  {
    modelName: 'Franklin Power+ Lithium (48V × 32Ah)',
    slug: 'franklin-power-plus-lithium-48v-32ah',
    batteryType: 'Lithium',
    batteryCapacity: '48V × 32Ah',
    mileage: '60–80 km',
    price: 62000,
    description:
      'Franklin Power+ electric scooter configured with a 48V × 32Ah Lithium battery pack delivering 60–80 km claimed riding range.',
    displayOrder: 2,
  },
  {
    modelName: 'Franklin Power+ Lithium (48V × 36Ah)',
    slug: 'franklin-power-plus-lithium-48v-36ah',
    batteryType: 'Lithium',
    batteryCapacity: '48V × 36Ah',
    mileage: '70–90 km',
    price: 68000,
    description:
      'Franklin Power+ electric scooter configured with a 48V × 36Ah Lithium battery pack delivering 70–90 km claimed riding range.',
    displayOrder: 3,
  },
  {
    modelName: 'Franklin Power+ Lithium (60V × 30Ah)',
    slug: 'franklin-power-plus-lithium-60v-30ah',
    batteryType: 'Lithium',
    batteryCapacity: '60V × 30Ah',
    mileage: '60–80 km',
    price: 72000,
    description:
      'Franklin Power+ electric scooter configured with a 60V × 30Ah Lithium battery pack delivering 60–80 km claimed riding range.',
    displayOrder: 4,
  },
  {
    modelName: 'Franklin Power+ Lithium (60V × 45Ah)',
    slug: 'franklin-power-plus-lithium-60v-45ah',
    batteryType: 'Lithium',
    batteryCapacity: '60V × 45Ah',
    mileage: '100–125 km',
    price: 85000,
    description:
      'Franklin Power+ electric scooter configured with a high-capacity 60V × 45Ah Lithium battery pack delivering 100–125 km claimed riding range.',
    displayOrder: 5,
  },
];

const WARIVO_MODELS_DATA = [
  {
    modelName: 'Edge',
    slug: 'warivo-edge',
    isRtoRequired: false,
    prices: [69750, 89750, 117000, 136000, 149000],
    displayOrder: 1,
  },
  {
    modelName: 'Edge Sports',
    slug: 'warivo-edge-sports',
    isRtoRequired: false,
    prices: [76500, 96650, 124000, 142000, 156000],
    displayOrder: 2,
  },
  {
    modelName: 'Nova X Sports',
    slug: 'warivo-nova-x-sports',
    isRtoRequired: false,
    prices: [88550, 108900, 136000, 154000, 167000],
    displayOrder: 3,
  },
  {
    modelName: 'Panzer',
    slug: 'warivo-panzer',
    isRtoRequired: false,
    prices: [90500, 112000, 139000, 158000, 171000],
    displayOrder: 4,
  },
  {
    modelName: 'Nova S',
    slug: 'warivo-nova-s',
    isRtoRequired: false,
    prices: [93000, 113500, 138500, 158000, 172000],
    displayOrder: 5,
  },
  {
    modelName: 'Majesty',
    slug: 'warivo-majesty',
    isRtoRequired: false,
    prices: [95500, 115000, 142000, 161000, 174000],
    displayOrder: 6,
  },
  {
    modelName: 'Aero (RTO)',
    slug: 'warivo-aero-rto',
    isRtoRequired: true,
    prices: [97900, 117900, 143500, 162300, 175500],
    displayOrder: 7,
  },
  {
    modelName: 'CRX (RTO)',
    slug: 'warivo-crx-rto',
    isRtoRequired: true,
    prices: [105900, 125900, 149700, 168500, 181700],
    displayOrder: 8,
  },
];

const WARIVO_BATTERY_CONFIGS = [
  {
    label: 'Graphene 60V × 45Ah',
    batteryType: 'Graphene',
    batteryCapacity: '60V × 45Ah',
    mileage: '125 km',
    warranty: 'Graphene battery: 2 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
  },
  {
    label: 'Lithium 2.7 kW',
    batteryType: 'Lithium',
    batteryCapacity: '2.7 kW',
    mileage: '125 km',
    warranty: 'Lithium battery: 3 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
  },
  {
    label: 'Lithium 3.6 kW',
    batteryType: 'Lithium',
    batteryCapacity: '3.6 kW',
    mileage: '150 km',
    warranty: 'Lithium battery: 3 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
  },
  {
    label: 'Lithium 4.5 kW',
    batteryType: 'Lithium',
    batteryCapacity: '4.5 kW',
    mileage: '180 km',
    warranty: 'Lithium battery: 3 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
  },
  {
    label: 'Lithium 5.4 kW',
    batteryType: 'Lithium',
    batteryCapacity: '5.4 kW',
    mileage: '250 km',
    warranty: 'Lithium battery: 3 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
  },
];

const WARIVO_CHARGES = [
  {
    label: 'Mandatory Fittings',
    amount: 2500,
    note: 'Charged separately from listed scooter price',
  },
  {
    label: 'Extra Fittings',
    amount: 3500,
    note: 'Optional accessories / extra fittings charged separately',
  },
];

const BGAUSS_MODELS = [
  { modelName: 'Oowah EX', slug: 'bgauss-oowah-ex', displayOrder: 1 },
  { modelName: 'Oowah Max', slug: 'bgauss-oowah-max', displayOrder: 2 },
  { modelName: 'C12 Max 2.0', slug: 'bgauss-c12-max-2-0', displayOrder: 3 },
  { modelName: 'C12 Max 3.0', slug: 'bgauss-c12-max-3-0', displayOrder: 4 },
  { modelName: 'C12 Max R', slug: 'bgauss-c12-max-r', displayOrder: 5 },
];

async function ensureDefaultAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@newindiamotors.in').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'NewIndia@2026';

  const existing = await Admin.findOne({ email });
  if (!existing) {
    await Admin.create({
      name: 'New India Motors Admin',
      email,
      password,
      role: 'admin',
    });
    console.log(`[Seed] Created default admin account (${email})`);
  }
}

async function ensureShowroomSettings() {
  const existing = await ShowroomSettings.findOne({ singletonKey: 'primary' });
  if (!existing) {
    await ShowroomSettings.create({
      singletonKey: 'primary',
      showroomName: 'NEW INDIA MOTORS',
      subtitle: 'Sales | Service | Spares',
      tagline: 'Ride Smart... Live Better...',
      address: 'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.',
      shortAddress: 'South Raja Street, Chennimalai, Erode, Tamil Nadu – 638051',
      phonePrimary: '98657 50184',
      phoneSecondary: '97860 00515',
      whatsappNumber: '919865750184',
      email: 'newindiamotors2026@gmail.com',
      businessHours: '',
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India',
      googleMapsEmbedUrl:
        'https://maps.google.com/maps?q=South%20Raja%20Street%20Chennimalai%20638051%20Tamil%20Nadu%20India&t=&z=16&ie=UTF8&iwloc=&output=embed',
      socialLinks: {
        facebook: '',
        instagram: '',
        youtube: '',
      },
      additionalCharges: [
        { label: 'Mandatory Fittings', amount: 2500, appliesTo: 'Warivo' },
        { label: 'Extra Fittings', amount: 3500, appliesTo: 'Warivo' },
      ],
    });
    console.log('[Seed] Created default showroom settings');
  }
}

async function seedCatalog({ force = false } = {}) {
  await ensureDefaultAdmin();
  await ensureShowroomSettings();

  const existingBrandCount = await Brand.countDocuments();
  if (existingBrandCount > 0 && !force) {
    return { seeded: false, reason: 'Brands already exist' };
  }

  if (force) {
    await Product.deleteMany({});
    await Brand.deleteMany({});
  }

  // 1. Franklin Power+
  const franklinBrand = await Brand.create({
    name: 'Franklin Power+',
    slug: 'franklin',
    slotOrder: 1,
    isConfigured: true,
    active: true,
    image: '/images/franklin/left.jpg',
    bannerImage: '/images/franklin/left.jpg',
    tagline: 'Dependable Everyday Electric Mobility',
    description:
      'Practical electric scooters available in five verified Lead Acid and Lithium battery configurations.',
    warrantyInfo: [],
    additionalCharges: [],
  });

  // 2. Warivo
  const warivoBrand = await Brand.create({
    name: 'Warivo',
    slug: 'warivo',
    slotOrder: 2,
    isConfigured: true,
    active: true,
    image: '/images/warivo-majesty/front.jpg',
    bannerImage: '/images/warivo-majesty/front.jpg',
    tagline: 'Long-Range Urban & RTO Electric Scooters',
    description:
      'Eight versatile electric scooter models configurable across Graphene and Lithium battery packs up to 250 km claimed range.',
    warrantyInfo: [
      { component: 'Graphene Battery', duration: '2 years' },
      { component: 'Lithium Battery', duration: '3 years' },
      { component: 'Motor', duration: '3 years' },
      { component: 'Controller', duration: '1 year' },
      { component: 'Charger', duration: '1 year' },
    ],
    additionalCharges: WARIVO_CHARGES,
  });

  // 3. BGAUSS
  const bgaussBrand = await Brand.create({
    name: 'BGAUSS',
    slug: 'bgauss',
    slotOrder: 3,
    isConfigured: true,
    active: true,
    image: '/images/bgauss-c12-max-3-0/front-left.jpg',
    bannerImage: '/images/bgauss-c12-max-3-0/front-left.jpg',
    tagline: 'Engineered Electric Commuters',
    description:
      'Explore the Oowah and C12 Max lineup at New India Motors. Visit or contact our Chennimalai showroom for availability and test rides.',
    warrantyInfo: [],
    additionalCharges: [],
  });

  // 4-6. Three configurable brand slots (not invented)
  await Brand.insertMany([
    {
      name: 'Brand Slot 4',
      slug: 'brand-slot-4',
      slotOrder: 4,
      isConfigured: false,
      active: true,
      description: 'Reserved configurable brand slot ready for future showroom expansion.',
    },
    {
      name: 'Brand Slot 5',
      slug: 'brand-slot-5',
      slotOrder: 5,
      isConfigured: false,
      active: true,
      description: 'Reserved configurable brand slot ready for future showroom expansion.',
    },
    {
      name: 'Brand Slot 6',
      slug: 'brand-slot-6',
      slotOrder: 6,
      isConfigured: false,
      active: true,
      description: 'Reserved configurable brand slot ready for future showroom expansion.',
    },
  ]);

  // Seed Franklin Power+ 5 configurations
  const franklinDocs = FRANKLIN_VARIANTS.map((item) => ({
    brandId: franklinBrand._id,
    modelName: item.modelName,
    slug: item.slug,
    description: item.description,
    price: item.price,
    priceDisplay: formatINR(item.price),
    batteryType: item.batteryType,
    batteryCapacity: item.batteryCapacity,
    motorPower: '',
    mileage: item.mileage,
    chargingInfo: '',
    warranty: '',
    colors: [],
    images: [
      '/images/franklin/left.jpg',
      '/images/franklin/front.jpg',
      '/images/franklin/right.jpg',
      '/images/franklin/rear.jpg',
    ],
    images360: [
      '/images/franklin/front.jpg',
      '/images/franklin/right.jpg',
      '/images/franklin/rear.jpg',
      '/images/franklin/left.jpg',
    ],
    features: [
      `${item.batteryType} Battery (${item.batteryCapacity})`,
      `Claimed Range: ${item.mileage}`,
    ],
    variants: [],
    additionalCharges: [],
    isRtoRequired: false,
    available: true,
    displayOrder: item.displayOrder,
  }));

  // Seed Warivo 8 models (each with 5 battery configurations)
  const warivoDocs = WARIVO_MODELS_DATA.map((model) => {
    const variants = WARIVO_BATTERY_CONFIGS.map((cfg, idx) => {
      const price = model.prices[idx];
      return {
        label: cfg.label,
        batteryType: cfg.batteryType,
        batteryCapacity: cfg.batteryCapacity,
        motorPower: '',
        mileage: cfg.mileage,
        price,
        priceDisplay: formatINR(price),
        warranty: cfg.warranty,
      };
    });

    const isEdge = model.slug === 'warivo-edge';
    const isNovaS = model.slug === 'warivo-nova-s';
    const isNovaXSports = model.slug === 'warivo-nova-x-sports';
    const isCrx = model.slug === 'warivo-crx-rto';
    const isAero = model.slug === 'warivo-aero-rto';
    const isPanzer = model.slug === 'warivo-panzer';
    const isMajesty = model.slug === 'warivo-majesty';
    const isEdgeSports = model.slug === 'warivo-edge-sports';
    const baseVariant = variants[0];
    return {
      brandId: warivoBrand._id,
      modelName: model.modelName,
      slug: model.slug,
      description: `Warivo ${model.modelName}${model.isRtoRequired ? ' (RTO Registered Model)' : ''} available with Graphene 60V × 45Ah and Lithium 2.7 kW to 5.4 kW battery configurations.`,
      price: baseVariant.price,
      priceDisplay: `Starting ${baseVariant.priceDisplay}`,
      batteryType: 'Graphene / Lithium',
      batteryCapacity: '60V × 45Ah / 2.7–5.4 kW',
      motorPower: '',
      mileage: '125–250 km',
      chargingInfo: '',
      warranty:
        'Graphene battery: 2 years | Lithium battery: 3 years | Motor: 3 years | Controller: 1 year | Charger: 1 year',
      colors: [],
      images: isMajesty
        ? [
            '/images/warivo-majesty/left.jpg',
            '/images/warivo-majesty/front.jpg',
            '/images/warivo-majesty/right.jpg',
            '/images/warivo-majesty/rear.jpg',
          ]
        : isPanzer
        ? [
            '/images/warivo-panzer/left.jpg',
            '/images/warivo-panzer/front.jpg',
            '/images/warivo-panzer/right.jpg',
            '/images/warivo-panzer/rear.jpg',
          ]
        : isAero
        ? [
            '/images/warivo-aero/main.jpg',
            '/images/warivo-aero/front-detail.jpg',
            '/images/warivo-aero/side-detail.jpg',
          ]
        : isCrx
        ? [
            '/images/warivo-crx/left.jpg',
            '/images/warivo-crx/front.jpg',
            '/images/warivo-crx/right.jpg',
            '/images/warivo-crx/rear.jpg',
          ]
        : isNovaXSports
        ? [
            '/images/warivo-nova-x-sports/side-left.jpg',
            '/images/warivo-nova-x-sports/front.png',
            '/images/warivo-nova-x-sports/side-right.jpg',
          ]
        : isEdgeSports
        ? [
            '/images/warivo-edge-sports/side-left.jpg',
            '/images/warivo-edge-sports/front.jpg',
            '/images/warivo-edge-sports/side-right.jpg',
            '/images/warivo-edge-sports/rear.jpg',
          ]
        : isNovaS
        ? [
            '/images/warivo-nova-s/side-left.jpg',
            '/images/warivo-nova-s/front.jpg',
            '/images/warivo-nova-s/side-right.jpg',
            '/images/warivo-nova-s/rear.jpg',
          ]
        : isEdge
        ? [
            '/images/warivo-nova-edge/side-front.jpg',
            '/images/warivo-nova-edge/front.png',
            '/images/warivo-nova-edge/side-rear.jpg',
          ]
        : ['/images/warivo-scooter.jpg'],
      images360: isMajesty
        ? [
            '/images/warivo-majesty/front.jpg',
            '/images/warivo-majesty/right.jpg',
            '/images/warivo-majesty/rear.jpg',
            '/images/warivo-majesty/left.jpg',
          ]
        : isPanzer
        ? [
            '/images/warivo-panzer/front.jpg',
            '/images/warivo-panzer/right.jpg',
            '/images/warivo-panzer/rear.jpg',
            '/images/warivo-panzer/left.jpg',
          ]
        : isAero
        ? [
            '/images/warivo-aero/main.jpg',
            '/images/warivo-aero/front-detail.jpg',
            '/images/warivo-aero/side-detail.jpg',
          ]
        : isCrx
        ? [
            '/images/warivo-crx/front.jpg',
            '/images/warivo-crx/right.jpg',
            '/images/warivo-crx/rear.jpg',
            '/images/warivo-crx/left.jpg',
          ]
        : isNovaXSports
        ? [
            '/images/warivo-nova-x-sports/front.png',
            '/images/warivo-nova-x-sports/side-right.jpg',
            '/images/warivo-nova-x-sports/side-left.jpg',
          ]
        : isEdgeSports
        ? [
            '/images/warivo-edge-sports/front.jpg',
            '/images/warivo-edge-sports/side-right.jpg',
            '/images/warivo-edge-sports/rear.jpg',
            '/images/warivo-edge-sports/side-left.jpg',
          ]
        : isNovaS
        ? [
            '/images/warivo-nova-s/front.jpg',
            '/images/warivo-nova-s/side-right.jpg',
            '/images/warivo-nova-s/rear.jpg',
            '/images/warivo-nova-s/side-left.jpg',
          ]
        : isEdge
        ? [
            '/images/warivo-nova-edge/front.png',
            '/images/warivo-nova-edge/side-front.jpg',
            '/images/warivo-nova-edge/side-rear.jpg',
          ]
        : [
            '/images/warivo-scooter.jpg',
            '/images/scooter-right.jpg',
            '/images/scooter-rear.jpg',
            '/images/scooter-side.jpg',
          ],
      features: [
        '5 selectable battery configurations (Graphene & Lithium)',
        'Up to 250 km claimed riding range (5.4 kW Lithium)',
        model.isRtoRequired ? 'RTO registration model' : 'Available at New India Motors, Chennimalai',
      ],
      variants,
      additionalCharges: WARIVO_CHARGES,
      isRtoRequired: model.isRtoRequired,
      available: true,
      displayOrder: model.displayOrder,
    };
  });

  // Seed BGAUSS 5 models (Contact for Price, no invented specs)
  const bgaussDocs = BGAUSS_MODELS.map((model) => {
    const isOowahEx = model.slug === 'bgauss-oowah-ex';
    const isOowahMax = model.slug === 'bgauss-oowah-max';
    const isC12MaxR = model.slug === 'bgauss-c12-max-r';
    const isC12Max2 = model.slug === 'bgauss-c12-max-2-0';
    const isC12Max3 = model.slug === 'bgauss-c12-max-3-0';
    return {
      brandId: bgaussBrand._id,
      modelName: model.modelName,
      slug: model.slug,
      description: `BGAUSS ${model.modelName} electric scooter. Verified showroom pricing and detailed technical specifications are available on enquiry.`,
      price: null,
      priceDisplay: 'Contact for Price',
      batteryType: '',
      batteryCapacity: '',
      motorPower: '',
      mileage: '',
      chargingInfo: '',
      warranty: '',
      colors: [],
      images: isC12Max3
        ? [
            '/images/bgauss-c12-max-3-0/front-left.jpg',
            '/images/bgauss-c12-max-3-0/side-right.png',
            '/images/bgauss-c12-max-3-0/rear-left.png',
            '/images/bgauss-c12-max-3-0/side-right-alt.png',
          ]
        : isC12Max2
        ? [
            '/images/bgauss-c12-max-2-0/front.jpg',
            '/images/bgauss-c12-max-2-0/side-right.jpg',
            '/images/bgauss-c12-max-2-0/rear.jpg',
            '/images/bgauss-c12-max-2-0/side-left.jpg',
          ]
        : isC12MaxR
        ? [
            '/images/bgauss-c12-max-r/side-left.jpg',
            '/images/bgauss-c12-max-r/front.jpg',
            '/images/bgauss-c12-max-r/side-right.jpg',
            '/images/bgauss-c12-max-r/rear.jpg',
          ]
        : isOowahMax
        ? [
            '/images/bgauss-oowah-max/left-front.jpg',
            '/images/bgauss-oowah-max/front.jpg',
            '/images/bgauss-oowah-max/right-front.jpg',
            '/images/bgauss-oowah-max/rear.jpg',
          ]
        : isOowahEx
        ? [
            '/images/bgauss-oowah-ex/left.jpg',
            '/images/bgauss-oowah-ex/front.jpg',
            '/images/bgauss-oowah-ex/right.jpg',
            '/images/bgauss-oowah-ex/rear.jpg',
          ]
        : ['/images/bgauss-scooter.jpg'],
      images360: isC12Max3
        ? [
            '/images/bgauss-c12-max-3-0/front-left.jpg',
            '/images/bgauss-c12-max-3-0/side-right.png',
            '/images/bgauss-c12-max-3-0/rear-left.png',
          ]
        : isC12Max2
        ? [
            '/images/bgauss-c12-max-2-0/front.jpg',
            '/images/bgauss-c12-max-2-0/side-right.jpg',
            '/images/bgauss-c12-max-2-0/rear.jpg',
            '/images/bgauss-c12-max-2-0/side-left.jpg',
          ]
        : isC12MaxR
        ? [
            '/images/bgauss-c12-max-r/front.jpg',
            '/images/bgauss-c12-max-r/side-right.jpg',
            '/images/bgauss-c12-max-r/rear.jpg',
            '/images/bgauss-c12-max-r/side-left.jpg',
          ]
        : isOowahMax
        ? [
            '/images/bgauss-oowah-max/front.jpg',
            '/images/bgauss-oowah-max/right-front.jpg',
            '/images/bgauss-oowah-max/rear.jpg',
            '/images/bgauss-oowah-max/left-front.jpg',
          ]
        : isOowahEx
        ? [
            '/images/bgauss-oowah-ex/front.jpg',
            '/images/bgauss-oowah-ex/right.jpg',
            '/images/bgauss-oowah-ex/rear.jpg',
            '/images/bgauss-oowah-ex/left.jpg',
          ]
        : [
            '/images/bgauss-scooter.jpg',
            '/images/scooter-side.jpg',
            '/images/scooter-rear.jpg',
            '/images/scooter-right.jpg',
          ],
      features: [],
      variants: [],
      additionalCharges: [],
      isRtoRequired: false,
      available: true,
      displayOrder: model.displayOrder,
    };
  });

  await Product.insertMany([...franklinDocs, ...warivoDocs, ...bgaussDocs]);
  console.log('[Seed] Seeded 6 brand slots and 18 verified product entries');

  return { seeded: true };
}

module.exports = { seedCatalog, formatINR };
