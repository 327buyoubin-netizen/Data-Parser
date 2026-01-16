import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from "lucide-react";
import type { RadarModel } from "@shared/schema";

interface ModelCardProps {
  model: RadarModel;
  index: number;
}

function formatNumber(num: number): string {
  return num.toLocaleString("ko-KR");
}

function formatPercent(num: number): string {
  if (num >= 0) {
    return `+${(num * 100).toFixed(1)}%`;
  }
  return `${(num * 100).toFixed(1)}%`;
}

function formatChange(num: number): string {
  if (num > 0) {
    return `+${formatNumber(num)}`;
  }
  return formatNumber(num);
}

export function ModelCard({ model, index }: ModelCardProps) {
  const isPositiveChange = model.momAbs > 0;
  const isNegativeChange = model.momAbs < 0;
  const isNewEntry = model.prevSales === 0;

  return (
    <Card 
      className="hover-elevate transition-all duration-200"
      data-testid={`card-model-${model.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="flex-shrink-0 w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-semibold text-primary" data-testid={`text-rank-${model.id}`}>
                {model.rank}
              </span>
            </div>
            
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 
                  className="font-semibold text-foreground truncate"
                  data-testid={`text-model-name-${model.id}`}
                >
                  {model.modelName}
                </h3>
                {isNewEntry && (
                  <Badge variant="secondary" className="text-xs">
                    신규
                  </Badge>
                )}
              </div>
              <p 
                className="text-sm text-muted-foreground"
                data-testid={`text-brand-${model.id}`}
              >
                {model.brand}
              </p>
            </div>
          </div>

          <div className="flex-shrink-0 text-right">
            <p 
              className="text-lg font-bold text-foreground"
              data-testid={`text-sales-${model.id}`}
            >
              {formatNumber(model.sales)}
              <span className="text-sm font-normal text-muted-foreground ml-1">대</span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 flex-wrap">
          <div 
            className={`flex items-center gap-1 px-2 py-1 rounded-md ${
              isPositiveChange 
                ? "bg-chart-1/10 text-chart-1" 
                : isNegativeChange 
                  ? "bg-destructive/10 text-destructive"
                  : "bg-muted text-muted-foreground"
            }`}
            data-testid={`badge-mom-abs-${model.id}`}
          >
            {isPositiveChange ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : isNegativeChange ? (
              <TrendingDown className="h-3.5 w-3.5" />
            ) : (
              <Minus className="h-3.5 w-3.5" />
            )}
            <span className="text-sm font-medium">
              {formatChange(model.momAbs)}대
            </span>
          </div>

          {!isNewEntry && (
            <div 
              className={`flex items-center gap-1 px-2 py-1 rounded-md ${
                isPositiveChange 
                  ? "bg-chart-1/10 text-chart-1" 
                  : isNegativeChange 
                    ? "bg-destructive/10 text-destructive"
                    : "bg-muted text-muted-foreground"
              }`}
              data-testid={`badge-mom-pct-${model.id}`}
            >
              <span className="text-sm font-medium">
                {formatPercent(model.momPct)}
              </span>
            </div>
          )}

          {model.rankChange !== 0 && (
            <div 
              className={`flex items-center gap-1 px-2 py-1 rounded-md ${
                model.rankChange > 0 
                  ? "bg-chart-2/10 text-chart-2" 
                  : "bg-destructive/10 text-destructive"
              }`}
              data-testid={`badge-rank-change-${model.id}`}
            >
              {model.rankChange > 0 ? (
                <ArrowUp className="h-3.5 w-3.5" />
              ) : (
                <ArrowDown className="h-3.5 w-3.5" />
              )}
              <span className="text-sm font-medium">
                {Math.abs(model.rankChange)}순위
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            asChild
            data-testid={`button-danawa-${model.id}`}
          >
            <a href={model.danawaUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              다나와 원문 보기
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ModelCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-8 h-8 rounded-md bg-muted animate-pulse" />
            <div className="flex-1">
              <div className="h-5 w-32 bg-muted animate-pulse rounded" />
              <div className="h-4 w-20 bg-muted animate-pulse rounded mt-1" />
            </div>
          </div>
          <div className="h-6 w-16 bg-muted animate-pulse rounded" />
        </div>
        <div className="mt-4 flex gap-3">
          <div className="h-7 w-20 bg-muted animate-pulse rounded-md" />
          <div className="h-7 w-16 bg-muted animate-pulse rounded-md" />
          <div className="h-7 w-16 bg-muted animate-pulse rounded-md" />
        </div>
        <div className="mt-4 pt-3 border-t border-border">
          <div className="h-9 w-full bg-muted animate-pulse rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}
