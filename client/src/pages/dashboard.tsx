import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ModelCard, ModelCardSkeleton } from "@/components/model-card";
import { RadarFiltersComponent } from "@/components/radar-filters";
import { 
  Radar, 
  TrendingUp, 
  BarChart3, 
  RefreshCw,
  AlertCircle,
  Car
} from "lucide-react";
import type { RadarResponse, RadarFilters, Nation } from "@shared/schema";

function getDefaultMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed, so current month - 1 for previous month data
  const prevMonth = month === 0 ? 12 : month;
  const prevYear = month === 0 ? year - 1 : year;
  return `${prevYear}-${String(prevMonth).padStart(2, "0")}`;
}

export default function Dashboard() {
  const [filters, setFilters] = useState<RadarFilters>({
    nation: "domestic",
    month: getDefaultMonth(),
    minSales: 300,
    includeNewEntries: false,
  });

  const { data, isLoading, isError, refetch, isFetching } = useQuery<RadarResponse>({
    queryKey: ["/api/radar", filters.nation, filters.month],
  });

  const filteredModels = useMemo(() => {
    if (!data?.models) return [];
    
    return data.models
      .filter((model) => {
        if (model.sales < filters.minSales) return false;
        if (!filters.includeNewEntries && model.prevSales === 0) return false;
        if (model.momAbs <= 0) return false; // Only show rising models
        return true;
      })
      .slice(0, 20); // Top 20
  }, [data?.models, filters.minSales, filters.includeNewEntries]);

  const availableMonths = data?.availableMonths || [getDefaultMonth()];

  const stats = useMemo(() => {
    if (!filteredModels.length) return null;
    
    const totalIncrease = filteredModels.reduce((sum, m) => sum + m.momAbs, 0);
    const avgIncrease = Math.round(totalIncrease / filteredModels.length);
    const topModel = filteredModels[0];
    
    return { totalIncrease, avgIncrease, topModel, count: filteredModels.length };
  }, [filteredModels]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary text-primary-foreground">
                <Radar className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">급상승 모델 레이더</h1>
                <p className="text-sm text-muted-foreground">자동차 판매 트렌드 분석</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                data-testid="button-refresh"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
                새로고침
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <RadarFiltersComponent
          filters={filters}
          onFiltersChange={setFilters}
          availableMonths={availableMonths}
        />

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-1/10">
                    <TrendingUp className="h-5 w-5 text-chart-1" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">급상승 모델 수</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-stat-count">
                      {stats.count}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-2/10">
                    <BarChart3 className="h-5 w-5 text-chart-2" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">총 증가량</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-stat-total">
                      +{stats.totalIncrease.toLocaleString("ko-KR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-3/10">
                    <TrendingUp className="h-5 w-5 text-chart-3" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">평균 증가량</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-stat-avg">
                      +{stats.avgIncrease.toLocaleString("ko-KR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-md bg-chart-4/10">
                    <Car className="h-5 w-5 text-chart-4" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">1위 모델</p>
                    <p 
                      className="text-lg font-bold text-foreground truncate max-w-[120px]"
                      data-testid="text-stat-top"
                      title={stats.topModel?.modelName}
                    >
                      {stats.topModel?.modelName || "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                급상승 모델 Top 20
              </h2>
              <Badge variant="secondary" data-testid="badge-nation">
                {filters.nation === "domestic" ? "국산" : "수입"}
              </Badge>
            </div>
            {data?.lastUpdated && (
              <p className="text-sm text-muted-foreground" data-testid="text-last-updated">
                업데이트: {new Date(data.lastUpdated).toLocaleDateString("ko-KR")}
              </p>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ModelCardSkeleton key={i} />
              ))}
            </div>
          ) : isError ? (
            <Card className="p-8">
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    데이터를 불러올 수 없습니다
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    잠시 후 다시 시도해 주세요
                  </p>
                </div>
                <Button onClick={() => refetch()} data-testid="button-retry">
                  다시 시도
                </Button>
              </div>
            </Card>
          ) : filteredModels.length === 0 ? (
            <Card className="p-8">
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted">
                  <Radar className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    조건에 맞는 모델이 없습니다
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    필터 조건을 변경해 보세요
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredModels.map((model, index) => (
                <ModelCard key={model.id} model={model} index={index} />
              ))}
            </div>
          )}
        </div>

        <footer className="border-t border-border pt-6 mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              데이터 출처: 다나와 자동차 (KAMA/KAIDA 공식 자료 기반)
            </p>
            <p>
              국산: 매월 1일 갱신 / 수입: 매월 15일경 갱신
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
