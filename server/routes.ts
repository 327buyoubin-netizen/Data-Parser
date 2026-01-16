import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { Nation } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get available months - this route MUST come before the parameterized route
  app.get("/api/radar/months", async (_req, res) => {
    try {
      const months = storage.getAvailableMonths();
      res.json({ months });
    } catch (error) {
      console.error("Error fetching available months:", error);
      res.status(500).json({ error: "Failed to fetch available months" });
    }
  });

  // Get radar data for a specific nation and month using path parameters
  // URL format: /api/radar/:nation/:month
  app.get("/api/radar/:nation/:month", async (req, res) => {
    try {
      const nation = req.params.nation as Nation;
      const month = req.params.month;
      
      // Validate nation
      if (nation !== "domestic" && nation !== "export") {
        return res.status(400).json({ 
          error: "Invalid nation. Must be 'domestic' or 'export'" 
        });
      }
      
      // Validate month format
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({ 
          error: "Invalid month format. Must be YYYY-MM" 
        });
      }
      
      const data = await storage.getRadarData(nation, month);
      res.json(data);
    } catch (error) {
      console.error("Error fetching radar data:", error);
      res.status(500).json({ error: "Failed to fetch radar data" });
    }
  });

  return httpServer;
}
