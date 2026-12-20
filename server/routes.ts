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

  return httpServer;
}
