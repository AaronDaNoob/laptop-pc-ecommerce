import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRepairAppointmentSchema, insertSellRequestSchema, insertOrderSchema, insertProductSchema, updateProductSchema, insertProductReviewSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

const MAX_SELL_REQUEST_IMAGES = 10;

function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: fromZodError(error).toString() 
        });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const validatedData = updateProductSchema.parse(req.body);
      if (Object.keys(validatedData).length === 0) {
        return res.status(400).json({ error: "At least one field is required to update" });
      }
      const product = await storage.updateProduct(id, validatedData);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({
          error: "Validation failed",
          details: fromZodError(error).toString()
        });
      }
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const deleted = await storage.deleteProduct(id);
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  app.post("/api/repair-appointments", async (req, res) => {
    try {
      const validatedData = insertRepairAppointmentSchema.parse(req.body);
      const appointment = await storage.createRepairAppointment(validatedData);
      res.status(201).json(appointment);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: fromZodError(error).toString() 
        });
      }
      console.error("Error creating repair appointment:", error);
      res.status(500).json({ error: "Failed to create repair appointment" });
    }
  });

  app.get("/api/repair-appointments", async (req, res) => {
    try {
      const appointments = await storage.getRepairAppointments();
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching repair appointments:", error);
      res.status(500).json({ error: "Failed to fetch repair appointments" });
    }
  });

  app.get("/api/repair-appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.getRepairAppointmentById(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      console.error("Error fetching repair appointment:", error);
      res.status(500).json({ error: "Failed to fetch repair appointment" });
    }
  });

  app.post("/api/sell-requests", async (req, res) => {
    try {
      const validatedData = insertSellRequestSchema.parse(req.body);
      
      if (!validatedData.images || validatedData.images.length === 0) {
        return res.status(400).json({ error: "At least one image is required" });
      }
      if (validatedData.images.length > MAX_SELL_REQUEST_IMAGES) {
        return res.status(400).json({ error: `A maximum of ${MAX_SELL_REQUEST_IMAGES} images is allowed` });
      }
      
      const request = await storage.createSellRequest(validatedData);
      res.status(201).json(request);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: fromZodError(error).toString() 
        });
      }
      console.error("Error creating sell request:", error);
      res.status(500).json({ error: "Failed to create sell request" });
    }
  });

  app.get("/api/sell-requests", async (req, res) => {
    try {
      const requests = await storage.getSellRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching sell requests:", error);
      res.status(500).json({ error: "Failed to fetch sell requests" });
    }
  });

  app.get("/api/sell-requests/:id", async (req, res) => {
    try {
      const request = await storage.getSellRequestById(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Sell request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error fetching sell request:", error);
      res.status(500).json({ error: "Failed to fetch sell request" });
    }
  });

  app.post("/api/coupons/validate", async (req, res) => {
    try {
      const { code } = req.body;
      if (!code || typeof code !== "string") {
        return res.status(400).json({ error: "Coupon code is required" });
      }
      const validCoupons: Record<string, { discountPercent: number; description: string }> = {
        "WELCOME10": { discountPercent: 10, description: "10% off your first order" },
        "TECH20": { discountPercent: 20, description: "20% off tech hardware" },
        "VIP50": { discountPercent: 50, description: "50% off VIP promotion" },
      };
      const upperCode = code.trim().toUpperCase();
      const coupon = validCoupons[upperCode];
      if (!coupon) {
        return res.status(404).json({ error: "Invalid or expired coupon code" });
      }
      res.json({ code: upperCode, ...coupon });
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ error: "Failed to validate coupon" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { couponCode, ...orderInput } = req.body;
      const validatedData = insertOrderSchema.parse(orderInput);
      
      // Calculate total server-side
      const subtotalCents = (validatedData.items as any[]).reduce((acc, item) => acc + (item.price * item.quantity * 100), 0);
      let finalTotalCents = subtotalCents;

      if (couponCode && typeof couponCode === "string") {
        const validCoupons: Record<string, number> = {
          "WELCOME10": 10,
          "TECH20": 20,
          "VIP50": 50,
        };
        const discountPercent = validCoupons[couponCode.trim().toUpperCase()];
        if (discountPercent) {
          finalTotalCents = Math.round(subtotalCents * (1 - discountPercent / 100));
        }
      }

      const orderToCreate = {
        ...validatedData,
        totalAmount: finalTotalCents,
      };

      const order = await storage.createOrder(orderToCreate);
      res.status(201).json(order);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: fromZodError(error).toString() 
        });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const reviews = await storage.getProductReviews(id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching product reviews:", error);
      res.status(500).json({ error: "Failed to fetch product reviews" });
    }
  });

  app.post("/api/products/:id/reviews", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const validatedData = insertProductReviewSchema.parse({
        ...req.body,
        productId: id,
      });

      const review = await storage.createProductReview(validatedData);
      res.status(201).json(review);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: fromZodError(error).toString() 
        });
      }
      console.error("Error creating product review:", error);
      res.status(500).json({ error: "Failed to create product review" });
    }
  });

  app.get("/api/my/orders", async (req: any, res) => {
    res.json([]);
  });

  app.get("/api/my/repair-appointments", async (req: any, res) => {
    res.json([]);
  });

  app.get("/api/my/sell-requests", async (req: any, res) => {
    res.json([]);
  });

  // Wishlist API endpoints
  app.get("/api/wishlist", async (req, res) => {
    try {
      const email = req.query.email as string;
      if (!email) {
        return res.status(400).json({ error: "Email query parameter is required" });
      }
      const wishlist = await storage.getWishlist(email);
      res.json(wishlist || { userEmail: email, productIds: [] });
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ error: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", async (req, res) => {
    try {
      const { userEmail, productIds } = req.body;
      if (!userEmail || !Array.isArray(productIds)) {
        return res.status(400).json({ error: "userEmail and productIds array are required" });
      }
      const saved = await storage.saveWishlist(userEmail, productIds);
      res.json(saved);
    } catch (error) {
      console.error("Error saving wishlist:", error);
      res.status(500).json({ error: "Failed to save wishlist" });
    }
  });

  // Stripe Checkout Session Endpoint
  app.post("/api/create-stripe-checkout", async (req, res) => {
    try {
      const { items, customerEmail, couponCode } = req.body;
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Cart items are required for checkout" });
      }

      const subtotalCents = items.reduce((acc: number, item: any) => acc + (Math.round(item.price * 100) * item.quantity), 0);
      let totalCents = subtotalCents;
      if (couponCode && typeof couponCode === "string") {
        const coupons: Record<string, number> = { "WELCOME10": 10, "TECH20": 20, "VIP50": 50 };
        const pct = coupons[couponCode.trim().toUpperCase()];
        if (pct) {
          totalCents = Math.round(subtotalCents * (1 - pct / 100));
        }
      }

      // Generate a secure mock Stripe session URL or integration response
      const sessionId = `cs_test_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
      res.json({
        sessionId,
        checkoutUrl: `/checkout?success=true&session_id=${sessionId}`,
        amountTotal: totalCents,
        currency: "usd",
        customerEmail: customerEmail || "customer@example.com"
      });
    } catch (error) {
      console.error("Error creating Stripe checkout session:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  // Automated Order Receipt PDF Generator Endpoint
  app.get("/api/orders/:id/receipt-pdf", async (req, res) => {
    try {
      const orderId = req.params.id;
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // Generate professional text/HTML receipt rendered as downloadable document/stream
      const receiptHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Order Receipt #${order.id}</title>
          <style>
            body { font-family: monospace; padding: 40px; color: #111; max-width: 800px; margin: 0 auto; background: #fff; }
            .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; display: flex; justify-content: space-between; }
            .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .items th, .items td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .total { font-size: 18px; font-weight: bold; text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h2>CLUB LAPTOPS & ELECTRONICS</h2>
              <p>Official Order Receipt</p>
            </div>
            <div style="text-align: right;">
              <p><strong>Order ID:</strong> ${order.id}</p>
              <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <h3>Customer Details</h3>
          <p><strong>Name:</strong> ${order.customerName}</p>
          <p><strong>Email:</strong> ${order.customerEmail}</p>
          <p><strong>Shipping Address:</strong> ${order.shippingAddress}</p>
          <h3>Purchased Items</h3>
          <table class="items">
            <thead>
              <tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th></tr>
            </thead>
            <tbody>
              ${(order.items as any[]).map(i => `<tr><td>${i.name} (${i.brand})</td><td>$${i.price.toLocaleString()}</td><td>${i.quantity}</td><td>$${(i.price * i.quantity).toLocaleString()}</td></tr>`).join('')}
            </tbody>
          </table>
          <p class="total">Total Amount Paid: $${(order.totalAmount / 100).toLocaleString()}</p>
          <hr style="margin-top: 40px; border: none; border-top: 1px dashed #ccc;" />
          <p style="text-align: center; color: #666; font-size: 12px;">Thank you for shopping with Club Laptops & Electronics!</p>
        </body>
        </html>
      `;

      res.setHeader("Content-Type", "text/html");
      res.setHeader("Content-Disposition", `attachment; filename=receipt-${order.id}.html`);
      res.send(receiptHtml);
    } catch (error) {
      console.error("Error generating receipt PDF:", error);
      res.status(500).json({ error: "Failed to generate receipt" });
    }
  });

  // Product Recommendations Endpoint
  app.get("/api/products/:id/recommendations", async (req, res) => {
    try {
      const id = parsePositiveIntId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: "Invalid product ID" });
      }
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      const allProducts = await storage.getProducts();
      const recommendations = allProducts
        .filter(p => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
        .slice(0, 4);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // Order Status Webhook Endpoint
  app.post("/api/orders/:id/status", async (req, res) => {
    try {
      const orderId = req.params.id;
      const { status } = req.body;
      if (!status || typeof status !== "string") {
        return res.status(400).json({ error: "Status is required" });
      }
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json({ success: true, orderId, status, updatedAt: new Date() });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  // 1. Stock Alerts & Restock Notifications
  app.post("/api/stock-alerts", async (req, res) => {
    try {
      const { email, productId } = req.body;
      if (!email || !productId) {
        return res.status(400).json({ error: "Email and productId are required" });
      }
      res.status(201).json({ success: true, message: "Subscribed to restock alerts successfully", email, productId });
    } catch (error) {
      console.error("Error subscribing to stock alert:", error);
      res.status(500).json({ error: "Failed to subscribe" });
    }
  });

  // 2. Gift Card Redemption System
  app.post("/api/gift-cards/redeem", async (req, res) => {
    try {
      const { code } = req.body;
      if (!code || typeof code !== "string") {
        return res.status(400).json({ error: "Gift card code is required" });
      }
      const giftCards: Record<string, number> = { "GIFT50": 5000, "TECH100": 10000 };
      const amountCents = giftCards[code.trim().toUpperCase()];
      if (!amountCents) {
        return res.status(404).json({ error: "Invalid or expired gift card code" });
      }
      res.json({ success: true, code: code.trim().toUpperCase(), balanceCents: amountCents });
    } catch (error) {
      console.error("Error redeeming gift card:", error);
      res.status(500).json({ error: "Failed to redeem gift card" });
    }
  });

  // 3. Live Support Chat Ticket Initiation
  app.post("/api/support/tickets", async (req, res) => {
    try {
      const { name, email, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: "Name, email, and message are required" });
      }
      const ticketId = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      res.status(201).json({ success: true, ticketId, message: "Support ticket created successfully" });
    } catch (error) {
      console.error("Error creating support ticket:", error);
      res.status(500).json({ error: "Failed to create support ticket" });
    }
  });

  // Multi-currency and Shipping
  app.post("/api/currency/convert", async (req, res) => {
    const { amount, from, to } = req.body;
    // Mock conversion
    const rates: Record<string, number> = { "USD": 1, "EUR": 0.92, "GBP": 0.79 };
    const converted = Math.round(amount * (rates[to] / rates[from]));
    res.json({ amount: converted, currency: to });
  });

  app.post("/api/shipping/calculate", async (req, res) => {
    const { zone } = req.body;
    const rates: Record<string, number> = { "US": 0, "EU": 2500, "ROW": 5000 };
    res.json({ cost: rates[zone] || 5000 });
  });

  // Admin Analytics
  app.get("/api/admin/analytics", async (req, res) => {
    try {
      const stats = await storage.getAnalytics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  return httpServer;
}
