import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Car, Ship } from "lucide-react";
import type { Nation, RadarFilters } from "@shared/schema";

interface RadarFiltersProps {
  filters: RadarFilters;
  onFiltersChange: (filters: RadarFilters) => void;
  availableMonths: string[];
}

function formatMonth(month: string): string {
  const [year, m] = month.split("-");
  return `${year}년 ${parseInt(m)}월`;
}

export function RadarFiltersComponent({
  filters,
  onFiltersChange,
  availableMonths,
}: RadarFiltersProps) {
  const handleNationChange = (nation: Nation) => {
    onFiltersChange({ ...filters, nation });
  };

  const handleMonthChange = (month: string) => {
    onFiltersChange({ ...filters, month });
  };

  const handleMinSalesChange = (value: number[]) => {
    onFiltersChange({ ...filters, minSales: value[0] });
  };

  const handleIncludeNewEntriesChange = (checked: boolean) => {
    onFiltersChange({ ...filters, includeNewEntries: checked });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Label className="text-sm font-medium mb-2 block">기간 선택</Label>
          <Select value={filters.month} onValueChange={handleMonthChange}>
            <SelectTrigger data-testid="select-month">
              <SelectValue placeholder="월 선택" />
            </SelectTrigger>
            <SelectContent>
              {availableMonths.map((month) => (
                <SelectItem key={month} value={month} data-testid={`option-month-${month}`}>
                  {formatMonth(month)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <Label className="text-sm font-medium mb-2 block">시장 구분</Label>
          <div className="flex gap-2">
            <Button
              variant={filters.nation === "domestic" ? "default" : "outline"}
              className="flex-1"
              onClick={() => handleNationChange("domestic")}
              data-testid="button-nation-domestic"
            >
              <Car className="h-4 w-4 mr-2" />
              국산
            </Button>
            <Button
              variant={filters.nation === "export" ? "default" : "outline"}
              className="flex-1"
              onClick={() => handleNationChange("export")}
              data-testid="button-nation-export"
            >
              <Ship className="h-4 w-4 mr-2" />
              수입
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4 rounded-md bg-card border border-border">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">최소 판매량</Label>
            <span 
              className="text-sm text-muted-foreground font-mono"
              data-testid="text-min-sales-value"
            >
              {filters.minSales.toLocaleString("ko-KR")}대 이상
            </span>
          </div>
          <Slider
            value={[filters.minSales]}
            onValueChange={handleMinSalesChange}
            min={0}
            max={2000}
            step={100}
            data-testid="slider-min-sales"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0</span>
            <span>500</span>
            <span>1,000</span>
            <span>1,500</span>
            <span>2,000</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="space-y-0.5">
            <Label htmlFor="include-new" className="text-sm font-medium">
              신규 진입 모델 포함
            </Label>
            <p className="text-xs text-muted-foreground">
              전월 판매량이 0인 모델도 표시합니다
            </p>
          </div>
          <Switch
            id="include-new"
            checked={filters.includeNewEntries}
            onCheckedChange={handleIncludeNewEntriesChange}
            data-testid="switch-include-new"
          />
        </div>
      </div>
    </div>
  );
}
