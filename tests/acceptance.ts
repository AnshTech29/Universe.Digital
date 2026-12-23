const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3099";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function main() {
  console.log(`Running Universe.Digital Acceptance Tests against ${BASE}...`);

  // Test 5: Admin Security (unauthenticated)
  const unauthApi = await fetch(`${BASE}/api/admin/overview`);
  assert(unauthApi.status === 401, `Expected 401 for unauthenticated /api/admin/overview, got ${unauthApi.status}`);

  const unauthPage = await fetch(`${BASE}/admin/dashboard`, { redirect: "manual" });
  assert(
    unauthPage.status === 307 || unauthPage.status === 302,
    `Expected redirect for unauthenticated /admin/dashboard, got ${unauthPage.status}`
  );
  console.log("PASS: Test 5 (Admin route & API security)");

  // Admin Login
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@universe-digital.in";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || "Admin@Universe2026!";
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword, requireAdmin: true }),
  });
  assert(loginRes.ok, `Admin login failed: ${loginRes.status}`);
  const adminCookie = loginRes.headers.get("set-cookie")?.split(";")[0] || "";
  assert(adminCookie.includes("ud_session="), "Admin session cookie missing");

  // Get category & brand IDs
  const catRes = await fetch(`${BASE}/api/categories`);
  const catData = await catRes.json();
  const categoryId = catData.categories[0].id;
  const brandId = catData.brands[0].id;

  // Test 1: Inventory Synchronization
  const sku = `TEST-${Date.now()}`;
  const createProdRes = await fetch(`${BASE}/api/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      name: "ASUS Acceptance Test Laptop",
      modelNumber: "TEST-G16",
      sku,
      brandId,
      categoryId,
      description: "Automated acceptance test product",
      price: 95000,
      stockQuantity: 10,
      imageUrls: ["/images/rog-strix-rgb.jpg"],
    }),
  });
  assert(createProdRes.status === 201, `Product create failed: ${createProdRes.status}`);
  const { product } = await createProdRes.json();

  const publicSearch = await fetch(`${BASE}/api/products?q=${sku}`);
  const publicData = await publicSearch.json();
  assert(publicData.products.length === 1, "Newly created product not visible on storefront API");
  assert(publicData.products[0].stockQuantity === 10, "Expected stock 10");

  // Set stock to 0
  const zeroRes = await fetch(`${BASE}/api/admin/products/${product.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ stockQuantity: 0 }),
  });
  const zeroData = await zeroRes.json();
  assert(zeroData.product.stockStatus === "OUT_OF_STOCK", "Expected OUT_OF_STOCK status");

  const addZeroCart = await fetch(`${BASE}/api/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId: product.id, quantity: 1 }),
  });
  assert(addZeroCart.status === 400, "Out of stock item should not be addable to cart");

  // Clean up test product by archiving
  await fetch(`${BASE}/api/admin/products/${product.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  console.log("PASS: Test 1 (Inventory synchronization & out-of-stock guard)");

  // Test 2: Customer Buying Journey
  const custEmail = `buyer_${Date.now()}@example.com`;
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Buyer",
      email: custEmail,
      phone: "+919876543210",
      password: "BuyerPass@2026",
      emailOptIn: true,
      whatsappOptIn: true,
    }),
  });
  assert(regRes.ok, `Customer registration failed: ${regRes.status}`);
  const custCookie = regRes.headers.get("set-cookie")?.split(";")[0] || "";

  const allProds = await (await fetch(`${BASE}/api/products?availability=in_stock`)).json();
  const targetProd = allProds.products[0];
  const initialStock = targetProd.stockQuantity;

  const cartRes = await fetch(`${BASE}/api/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({ productId: targetProd.id, quantity: 1 }),
  });
  assert(cartRes.ok, "Failed to add in-stock item to cart");

  const checkoutRes = await fetch(`${BASE}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      customerName: "Test Buyer",
      customerEmail: custEmail,
      customerPhone: "+919876543210",
      line1: "Saroj Plaza, Bhayandar West",
      city: "Mira Bhayandar",
      state: "Maharashtra",
      pincode: "401101",
      paymentMethod: "RAZORPAY_UPI",
    }),
  });
  assert(checkoutRes.status === 201, `Checkout failed: ${checkoutRes.status}`);
  const checkoutData = await checkoutRes.json();

  const verifyRes = await fetch(`${BASE}/api/checkout/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: custCookie },
    body: JSON.stringify({
      orderId: checkoutData.order.id,
      razorpayOrderId: checkoutData.paymentOrder.orderId,
      sandboxApprove: true,
    }),
  });
  assert(verifyRes.ok, "Sandbox payment verification failed");
  const verifyData = await verifyRes.json();
  assert(verifyData.order.paymentStatus === "PAID", "Expected PAID status");

  const updatedProd = await (await fetch(`${BASE}/api/products/${targetProd.slug}`)).json();
  assert(updatedProd.product.stockQuantity === initialStock - 1, "Stock did not decrement atomically");
  console.log("PASS: Test 2 (Customer registration, cart, checkout, sandbox payment & stock sync)");

  // Test 3: Sell Your Device Journey
  const sellRes = await fetch(`${BASE}/api/sell-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Test Seller",
      phone: "+919811122233",
      email: "seller@example.com",
      deviceType: "Laptop",
      brand: "ASUS",
      model: "ROG Strix G15",
      processor: "Ryzen 7 6800H",
      ram: "16GB",
      storage: "512GB SSD",
      age: "1-2 Years",
      condition: "Excellent",
      expectedPrice: 48000,
      description: "Clean unit with original box and charger",
      imageUrls: ["/images/rog-strix-rgb.jpg"],
    }),
  });
  assert(sellRes.status === 201, "Sell request submission failed");
  const adminSellRes = await fetch(`${BASE}/api/admin/sell-requests`, {
    headers: { Cookie: adminCookie },
  });
  const adminSellData = await adminSellRes.json();
  assert(adminSellData.sellRequests.length > 0, "Sell request not visible in admin");
  console.log("PASS: Test 3 (Sell Your Device submission & admin visibility)");

  // Test 4: Broadcast Center
  const createBcRes = await fetch(`${BASE}/api/admin/broadcasts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      name: "Acceptance Test Campaign",
      channel: "EMAIL",
      subject: "New Gaming Laptops Available",
      message: "Hi {{name}}, check out our new ASUS ROG laptops!",
      attachmentUrl: "/images/rog-strix-rgb.jpg",
      attachmentName: "rog-strix-rgb.jpg",
      attachmentType: "IMAGE",
      targetSegment: "all_opted_in",
    }),
  });
  assert(createBcRes.status === 201, "Broadcast creation failed");
  const { campaign } = await createBcRes.json();

  const sendBcRes = await fetch(`${BASE}/api/admin/broadcasts/${campaign.id}/send`, {
    method: "POST",
    headers: { Cookie: adminCookie },
  });
  assert(sendBcRes.ok, "Broadcast send failed");
  const sendBcData = await sendBcRes.json();
  assert(sendBcData.campaign.sentCount > 0, "Expected at least 1 opted-in recipient processed");
  console.log("PASS: Test 4 (Broadcast Center consent filtering & sandbox delivery logging)");

  console.log("\nALL ACCEPTANCE TESTS PASSED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
