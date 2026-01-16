import type { Handler, HandlerEvent, HandlerContext } from "@netlify/functions";

type Nation = "domestic" | "export";

interface RadarModel {
  id: string;
  rank: number;
  prevRank: number;
  modelName: string;
  brand: string;
  sales: number;
  prevSales: number;
  momAbs: number;
  momPct: number;
  rankChange: number;
  score: number;
  nation: Nation;
  month: string;
  danawaUrl: string;
}

interface RadarResponse {
  models: RadarModel[];
  availableMonths: string[];
  lastUpdated: string;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function zScore(value: number, values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance) || 1;
  return (value - mean) / stdDev;
}

function generateSampleData(nation: Nation, month: string): RadarModel[] {
  const domesticModels = [
    { brand: "현대", models: ["그랜저", "아반떼", "쏘나타", "투싼", "산타페", "팰리세이드", "캐스퍼", "코나", "아이오닉 5", "아이오닉 6"] },
    { brand: "기아", models: ["K5", "K8", "K9", "스포티지", "쏘렌토", "카니발", "레이", "모닝", "EV6", "EV9"] },
    { brand: "제네시스", models: ["G70", "G80", "G90", "GV60", "GV70", "GV80"] },
    { brand: "르노코리아", models: ["QM6", "XM3", "SM6", "마스터"] },
    { brand: "KG모빌리티", models: ["토레스", "코란도", "렉스턴", "티볼리"] },
  ];
  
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
  
  const brands = nation === "domestic" ? domesticModels : importModels;
  const salesRange = nation === "domestic" ? { min: 500, max: 8000 } : { min: 100, max: 3000 };
  const prevSalesRange = nation === "domestic" ? { min: 300, max: 8000 } : { min: 50, max: 3000 };
  
  // Use month as seed for consistent random data
  const monthHash = month.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const seededRandom = (index: number) => {
    const x = Math.sin(monthHash * index) * 10000;
    return x - Math.floor(x);
  };
  
  const modelList: RadarModel[] = [];
  let idx = 0;
  
  for (const brand of brands) {
    for (const modelName of brand.models) {
      idx++;
      const sales = Math.floor(seededRandom(idx) * (salesRange.max - salesRange.min)) + salesRange.min;
      const prevSales = Math.floor(seededRandom(idx + 100) * (prevSalesRange.max - prevSalesRange.min)) + prevSalesRange.min;
      const momAbs = sales - prevSales;
      const momPct = prevSales > 0 ? momAbs / prevSales : 0;
      const prevRank = idx + Math.floor(seededRandom(idx + 200) * 10) - 5;
      const rankChange = Math.max(1, prevRank) - idx;
      
      modelList.push({
        id: generateId(),
        rank: idx,
        prevRank: Math.max(1, prevRank),
        modelName,
        brand: brand.brand,
        sales,
        prevSales,
        momAbs,
        momPct: Math.min(momPct, 5),
        rankChange,
        score: 0,
        nation,
        month,
        danawaUrl: `https://auto.danawa.com/auto/?Month=${month}-00&Nation=${nation === "domestic" ? "domestic" : "export"}&Tab=Model&Work=record`,
      });
    }
  }
  
  // Filter positive growth models and calculate scores
  const positiveModels = modelList.filter(m => m.momAbs > 0);
  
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
  
  return positiveModels;
}

const availableMonths = ["2025-12", "2025-11", "2025-10", "2025-09"];

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  // Handle different path formats:
  // - Netlify: /.netlify/functions/radar/domestic/2025-12
  // - Redirect: /api/radar/domestic/2025-12
  let path = event.path;
  path = path.replace("/.netlify/functions/radar", "");
  path = path.replace("/api/radar", "");
  const segments = path.split("/").filter(Boolean);
  
  // Handle /api/radar/months
  if (segments[0] === "months") {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ months: availableMonths }),
    };
  }
  
  // Handle /api/radar/:nation/:month
  if (segments.length >= 2) {
    const nation = segments[0] as Nation;
    const month = segments[1];
    
    // Validate nation
    if (nation !== "domestic" && nation !== "export") {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Invalid nation. Must be 'domestic' or 'export'" }),
      };
    }
    
    // Validate month format
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Invalid month format. Must be YYYY-MM" }),
      };
    }
    
    const models = generateSampleData(nation, month);
    const response: RadarResponse = {
      models,
      availableMonths,
      lastUpdated: new Date().toISOString(),
    };
    
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(response),
    };
  }
  
  return {
    statusCode: 404,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ error: "Not found" }),
  };
};

export { handler };
