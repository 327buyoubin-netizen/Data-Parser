import { z } from "zod";

// Types for nation filter
export type Nation = "domestic" | "export";

// Radar model - represents a car model with sales data and scoring
export interface RadarModel {
  id: string;
  rank: number;
  prevRank: number;
  modelName: string;
  brand: string;
  sales: number;
  prevSales: number;
  momAbs: number; // month-over-month absolute change
  momPct: number; // month-over-month percentage change
  rankChange: number; // previous rank - current rank (positive = improved)
  score: number; // composite score for ranking
  nation: Nation;
  month: string; // format: YYYY-MM
  danawaUrl: string;
}

// Insert schema for creating radar models
export const insertRadarModelSchema = z.object({
  rank: z.number().int().positive(),
  prevRank: z.number().int().positive(),
  modelName: z.string().min(1),
  brand: z.string().min(1),
  sales: z.number().int().nonnegative(),
  prevSales: z.number().int().nonnegative(),
  momAbs: z.number().int(),
  momPct: z.number(),
  rankChange: z.number().int(),
  score: z.number(),
  nation: z.enum(["domestic", "export"]),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  danawaUrl: z.string().url(),
});

export type InsertRadarModel = z.infer<typeof insertRadarModelSchema>;

// Filter options for the dashboard
export interface RadarFilters {
  nation: Nation;
  month: string;
  minSales: number;
  includeNewEntries: boolean; // include models with prevSales = 0
}

// API response for radar data
export interface RadarResponse {
  models: RadarModel[];
  availableMonths: string[];
  lastUpdated: string;
}

// User types (keeping existing)
export interface User {
  id: string;
  username: string;
  password: string;
}

export const insertUserSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
