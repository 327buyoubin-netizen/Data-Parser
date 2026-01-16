import type { RadarModel, Nation, RadarResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getRadarData(nation: Nation, month: string): Promise<RadarResponse>;
  getAvailableMonths(): string[];
}

// Sample data generator for Korean car market
function generateSampleData(): Map<string, Map<Nation, RadarModel[]>> {
  const data = new Map<string, Map<Nation, RadarModel[]>>();
  
  // Available months
  const months = ["2025-12", "2025-11", "2025-10", "2025-09"];
  
  // Domestic (Korean) brands and models
  const domesticModels = [
    { brand: "현대", models: ["그랜저", "아반떼", "쏘나타", "투싼", "산타페", "팰리세이드", "캐스퍼", "코나", "아이오닉 5", "아이오닉 6"] },
    { brand: "기아", models: ["K5", "K8", "K9", "스포티지", "쏘렌토", "카니발", "레이", "모닝", "EV6", "EV9"] },
    { brand: "제네시스", models: ["G70", "G80", "G90", "GV60", "GV70", "GV80"] },
    { brand: "르노코리아", models: ["QM6", "XM3", "SM6", "마스터"] },
    { brand: "KG모빌리티", models: ["토레스", "코란도", "렉스턴", "티볼리"] },
  ];
  
  // Import brands and models
  const importModels = [
    { brand: "벤츠", models: ["E-클래스", "S-클래스", "GLC", "GLE", "C-클래스", "EQS", "EQE"] },
    { brand: "BMW", models: ["5시리즈", "3시리즈", "7시리즈", "X3", "X5", "X7", "iX", "i4"] },
    { brand: "아우디", models: ["A6", "A4", "Q5", "Q7", "e-tron GT", "Q4 e-tron"] },
    { brand: "폭스바겐", models: ["티구안", "투아렉", "골프", "ID.4"] },
    { brand: "토요타", models: ["캠리", "RAV4", "프리우스", "크라운", "하이랜더"] },
    { brand: "렉서스", models: ["ES", "RX", "NX", "LS", "LC"] },
    { brand: "볼보", models: ["XC60", "XC90", "S90", "XC40", "C40"] },
    { brand: "테슬라", models: ["모델 Y", "모델 3", "모델 X", "모델 S"] },
    { brand: "포르쉐", models: ["카이엔", "마칸", "파나메라", "타이칸"] },
  ];
  
  for (const month of months) {
    const monthData = new Map<Nation, RadarModel[]>();
    
    // Generate domestic models
    const domesticList: RadarModel[] = [];
    let domesticRank = 1;
    
    for (const brand of domesticModels) {
      for (const modelName of brand.models) {
        const sales = Math.floor(Math.random() * 8000) + 500;
        const prevSales = Math.floor(Math.random() * 8000) + 300;
        const momAbs = sales - prevSales;
        const momPct = prevSales > 0 ? momAbs / prevSales : 0;
        const prevRank = domesticRank + Math.floor(Math.random() * 10) - 5;
        const rankChange = Math.max(1, prevRank) - domesticRank;
        
        // Calculate composite score
        const score = calculateScore(momAbs, momPct, rankChange, domesticList);
        
        domesticList.push({
          id: randomUUID(),
          rank: domesticRank,
          prevRank: Math.max(1, prevRank),
          modelName,
          brand: brand.brand,
          sales,
          prevSales,
          momAbs,
          momPct: Math.min(momPct, 5), // Cap at 500%
          rankChange,
          score,
          nation: "domestic",
          month,
          danawaUrl: `https://auto.danawa.com/auto/?Month=${month}-00&Nation=domestic&Tab=Model&Work=record`,
        });
        
        domesticRank++;
      }
    }
    
    // Sort by score and re-rank
    domesticList.sort((a, b) => b.score - a.score);
    domesticList.forEach((m, i) => {
      m.rank = i + 1;
    });
    
    monthData.set("domestic", domesticList);
    
    // Generate import models
    const importList: RadarModel[] = [];
    let importRank = 1;
    
    for (const brand of importModels) {
      for (const modelName of brand.models) {
        const sales = Math.floor(Math.random() * 3000) + 100;
        const prevSales = Math.floor(Math.random() * 3000) + 50;
        const momAbs = sales - prevSales;
        const momPct = prevSales > 0 ? momAbs / prevSales : 0;
        const prevRank = importRank + Math.floor(Math.random() * 10) - 5;
        const rankChange = Math.max(1, prevRank) - importRank;
        
        const score = calculateScore(momAbs, momPct, rankChange, importList);
        
        importList.push({
          id: randomUUID(),
          rank: importRank,
          prevRank: Math.max(1, prevRank),
          modelName,
          brand: brand.brand,
          sales,
          prevSales,
          momAbs,
          momPct: Math.min(momPct, 5),
          rankChange,
          score,
          nation: "export",
          month,
          danawaUrl: `https://auto.danawa.com/auto/?Month=${month}-00&Nation=export&Tab=Model&Work=record`,
        });
        
        importRank++;
      }
    }
    
    // Sort by score and re-rank
    importList.sort((a, b) => b.score - a.score);
    importList.forEach((m, i) => {
      m.rank = i + 1;
    });
    
    monthData.set("export", importList);
    data.set(month, monthData);
  }
  
  return data;
}

// Calculate z-score for normalization
function zScore(value: number, values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance) || 1;
  return (value - mean) / stdDev;
}

// Calculate composite score based on the formula:
// score = 0.55 * z(mom_abs) + 0.35 * z(mom_pct) + 0.10 * z(rank_change)
function calculateScore(momAbs: number, momPct: number, rankChange: number, existingModels: RadarModel[]): number {
  const momAbsValues = existingModels.map(m => m.momAbs);
  const momPctValues = existingModels.map(m => m.momPct);
  const rankChangeValues = existingModels.map(m => m.rankChange);
  
  momAbsValues.push(momAbs);
  momPctValues.push(momPct);
  rankChangeValues.push(rankChange);
  
  const zMomAbs = zScore(momAbs, momAbsValues);
  const zMomPct = zScore(momPct, momPctValues);
  const zRankChange = zScore(rankChange, rankChangeValues);
  
  return 0.55 * zMomAbs + 0.35 * zMomPct + 0.10 * zRankChange;
}

export class MemStorage implements IStorage {
  private radarData: Map<string, Map<Nation, RadarModel[]>>;
  private availableMonths: string[];
  private lastUpdated: Date;

  constructor() {
    this.radarData = generateSampleData();
    this.availableMonths = ["2025-12", "2025-11", "2025-10", "2025-09"];
    this.lastUpdated = new Date();
  }

  async getRadarData(nation: Nation, month: string): Promise<RadarResponse> {
    const monthData = this.radarData.get(month);
    const models = monthData?.get(nation) || [];
    
    // Recalculate scores for proper sorting
    const positiveModels = models.filter(m => m.momAbs > 0);
    
    // Recalculate z-scores for proper ranking
    const momAbsValues = positiveModels.map(m => m.momAbs);
    const momPctValues = positiveModels.map(m => m.momPct);
    const rankChangeValues = positiveModels.map(m => m.rankChange);
    
    positiveModels.forEach(m => {
      m.score = 0.55 * zScore(m.momAbs, momAbsValues) + 
                0.35 * zScore(m.momPct, momPctValues) + 
                0.10 * zScore(m.rankChange, rankChangeValues);
    });
    
    // Sort by score descending
    positiveModels.sort((a, b) => b.score - a.score);
    
    // Reassign ranks
    positiveModels.forEach((m, i) => {
      m.rank = i + 1;
    });
    
    return {
      models: positiveModels,
      availableMonths: this.availableMonths,
      lastUpdated: this.lastUpdated.toISOString(),
    };
  }

  getAvailableMonths(): string[] {
    return this.availableMonths;
  }
}

export const storage = new MemStorage();
