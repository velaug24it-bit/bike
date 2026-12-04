process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_for_verification_12345';
process.env.ADMIN_EMAIL = 'admin@newindiamotors.in';
process.env.ADMIN_PASSWORD = 'NewIndia@2026';

const assert = require('node:assert/strict');
const http = require('node:http');
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedCatalog } = require('../src/seed/seedData');
const { createApp } = require('../src/app');

async function request(server, method, path, body = null, token = null) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${path}`;
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, data: json };
}

async function runTests() {
  await connectDB();
  await seedCatalog({ force: true });
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    // 1. Health check
    const health = await request(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    // 2. Brands: 6 slots (3 configured + 3 configurable)
    const brandsRes = await request(server, 'GET', '/api/brands');
    assert.equal(brandsRes.status, 200);
    assert.equal(brandsRes.data.data.length, 6);

    const franklin = brandsRes.data.data.find((b) => b.slug === 'franklin');
    const warivo = brandsRes.data.data.find((b) => b.slug === 'warivo');
    const bgauss = brandsRes.data.data.find((b) => b.slug === 'bgauss');
    const unconfigured = brandsRes.data.data.filter((b) => !b.isConfigured);

    assert.ok(franklin && warivo && bgauss);
    assert.equal(unconfigured.length, 3);
    assert.equal(franklin.modelCount, 5);
    assert.equal(warivo.modelCount, 8);
    assert.equal(bgauss.modelCount, 5);

    // 3. Verify Franklin Power+ exact 5 variants, battery, capacity, mileage, prices
    const franklinProducts = await request(server, 'GET', '/api/products/brand/franklin');
    assert.equal(franklinProducts.status, 200);
    assert.equal(franklinProducts.data.data.length, 5);
    assert.deepEqual(
      franklinProducts.data.data.map((p) => ({
        batteryType: p.batteryType,
        batteryCapacity: p.batteryCapacity,
        mileage: p.mileage,
        price: p.price,
      })),
      [
        { batteryType: 'Lead Acid', batteryCapacity: '48V × 32Ah', mileage: '50–60 km', price: 45000 },
        { batteryType: 'Lithium', batteryCapacity: '48V × 32Ah', mileage: '60–80 km', price: 62000 },
        { batteryType: 'Lithium', batteryCapacity: '48V × 36Ah', mileage: '70–90 km', price: 68000 },
        { batteryType: 'Lithium', batteryCapacity: '60V × 30Ah', mileage: '60–80 km', price: 72000 },
        { batteryType: 'Lithium', batteryCapacity: '60V × 45Ah', mileage: '100–125 km', price: 85000 },
      ]
    );

    // 4. Verify ALL 8 Warivo models and ALL 40 variant prices + mileages + separate charges
    const warivoProducts = await request(server, 'GET', '/api/products/brand/warivo');
    assert.equal(warivoProducts.status, 200);
    assert.equal(warivoProducts.data.data.length, 8);

    const expectedWarivoMatrix = {
      Edge: [69750, 89750, 117000, 136000, 149000],
      'Edge Sports': [76500, 96650, 124000, 142000, 156000],
      'Nova X Sports': [88550, 108900, 136000, 154000, 167000],
      Panzer: [90500, 112000, 139000, 158000, 171000],
      'Nova S': [93000, 113500, 138500, 158000, 172000],
      Majesty: [95500, 115000, 142000, 161000, 174000],
      'Aero (RTO)': [97900, 117900, 143500, 162300, 175500],
      'CRX (RTO)': [105900, 125900, 149700, 168500, 181700],
    };

    for (const [modelName, prices] of Object.entries(expectedWarivoMatrix)) {
      const found = warivoProducts.data.data.find((p) => p.modelName === modelName);
      assert.ok(found, `Missing Warivo model ${modelName}`);
      assert.deepEqual(
        found.variants.map((v) => v.price),
        prices,
        `Price mismatch for ${modelName}`
      );
      assert.deepEqual(
        found.variants.map((v) => v.mileage),
        ['125 km', '125 km', '150 km', '180 km', '250 km']
      );
    }

    assert.equal(warivo.additionalCharges.length, 2);
    assert.equal(warivo.additionalCharges[0].amount, 2500);
    assert.equal(warivo.additionalCharges[1].amount, 3500);

    // 5. Verify BGAUSS 5 models have Contact for Price
    const bgaussProducts = await request(server, 'GET', '/api/products/brand/bgauss');
    assert.equal(bgaussProducts.status, 200);
    assert.deepEqual(
      bgaussProducts.data.data.map((p) => p.modelName),
      ['Oowah EX', 'Oowah Max', 'C12 Max 2.0', 'C12 Max 3.0', 'C12 Max R']
    );
    bgaussProducts.data.data.forEach((p) => {
      assert.equal(p.price, null);
      assert.equal(p.priceDisplay, 'Contact for Price');
    });

    // 6. Unauthorized admin route blocked
    const unauth = await request(server, 'POST', '/api/brands', { name: 'Test' });
    assert.equal(unauth.status, 401);

    // 7. Admin login & full CRUD (Brands, Products, Showroom, Enquiries)
    const loginRes = await request(server, 'POST', '/api/admin/login', {
      email: 'admin@newindiamotors.in',
      password: 'NewIndia@2026',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.data.token);
    const token = loginRes.data.token;

    // Create & delete product
    const newProd = await request(
      server,
      'POST',
      '/api/products',
      {
        brandId: bgauss._id,
        modelName: 'Test Model',
        price: 99000,
        batteryType: 'Lithium',
      },
      token
    );
    assert.equal(newProd.status, 201);
    assert.equal(newProd.data.data.priceDisplay, '₹99,000');

    const updateProd = await request(
      server,
      'PUT',
      `/api/products/${newProd.data.data._id}`,
      { price: 102500, available: false },
      token
    );
    assert.equal(updateProd.status, 200);
    assert.equal(updateProd.data.data.priceDisplay, '₹1,02,500');
    assert.equal(updateProd.data.data.available, false);

    const delProd = await request(server, 'DELETE', `/api/products/${newProd.data.data._id}`, null, token);
    assert.equal(delProd.status, 200);

    // Create, update & delete brand
    const newBrand = await request(
      server,
      'POST',
      '/api/brands',
      { name: 'Temp EV Brand', tagline: 'Test tagline' },
      token
    );
    assert.equal(newBrand.status, 201);
    const updatedBrand = await request(
      server,
      'PUT',
      `/api/brands/${newBrand.data.data._id}`,
      { tagline: 'Updated tagline' },
      token
    );
    assert.equal(updatedBrand.status, 200);
    const delBrand = await request(server, 'DELETE', `/api/brands/${newBrand.data.data._id}`, null, token);
    assert.equal(delBrand.status, 200);

    // 8. Showroom & Enquiry lifecycle
    const showroom = await request(server, 'GET', '/api/showroom');
    assert.equal(showroom.status, 200);
    assert.equal(showroom.data.data.showroomName, 'NEW INDIA MOTORS');
    assert.ok(showroom.data.data.googleMapsUrl.includes('Chennimalai'));

    const updateShowroom = await request(
      server,
      'PUT',
      '/api/showroom',
      { businessHours: 'Mon - Sat: 9:30 AM - 8:00 PM' },
      token
    );
    assert.equal(updateShowroom.status, 200);
    assert.equal(updateShowroom.data.data.businessHours, 'Mon - Sat: 9:30 AM - 8:00 PM');

    const edge = warivoProducts.data.data.find((p) => p.modelName === 'Edge');
    const enq = await request(server, 'POST', '/api/enquiries', {
      customerName: 'Karthik',
      phone: '9876543210',
      brandId: warivo._id,
      productId: edge._id,
      selectedVariant: 'Lithium 3.6 kW',
      message: 'Interested in test ride',
    });
    assert.equal(enq.status, 201);

    const enquiriesList = await request(server, 'GET', '/api/enquiries', null, token);
    assert.equal(enquiriesList.status, 200);
    assert.equal(enquiriesList.data.data.length, 1);

    const enqStatus = await request(
      server,
      'PUT',
      `/api/enquiries/${enq.data.data._id}`,
      { status: 'contacted' },
      token
    );
    assert.equal(enqStatus.status, 200);
    assert.equal(enqStatus.data.data.status, 'contacted');

    console.log('ALL BACKEND API & CATALOG VERIFICATION TESTS PASSED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
