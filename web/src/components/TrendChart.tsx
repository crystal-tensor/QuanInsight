"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useMemo, useState, useEffect } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const COLORS = [
  "#00F3FF", // Cyan
  "#BC13FE", // Purple
  "#FF2A6D", // Red
  "#FFD700", // Gold
  "#FF8C00", // Orange
  "#00FF00", // Green
  "#FF00FF", // Magenta
];

interface DataPoint {
  Date: string;
  Category: string;
  Count: number;
}

interface TrendChartProps {
  data: DataPoint[];
}

const CustomTooltip = ({ active, payload, label, isNormalized }: any) => {
  const { t } = useLanguage();
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0A0A15] border border-[#1F1F30] p-4 rounded-lg shadow-[0_0_15px_rgba(0,243,255,0.2)]">
        <p className="text-[#E0E0E0] mb-2 font-mono">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm flex justify-between gap-4">
            <span>{t(`categories.${entry.name}`)}:</span>
            <span className="font-mono">
              {isNormalized 
                ? `${Number(entry.value).toFixed(1)}%` 
                : entry.value.toLocaleString()}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function TrendChart({ data }: TrendChartProps) {
  const { t } = useLanguage();
  const [isNormalized, setIsNormalized] = useState(false);
  const [visibleCategories, setVisibleCategories] = useState<Set<string>>(new Set());

  // Extract all unique categories
  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    data.forEach(d => cats.add(d.Category));
    return Array.from(cats).sort();
  }, [data]);

  // Initialize visible categories
  useEffect(() => {
    if (allCategories.length > 0 && visibleCategories.size === 0) {
      setVisibleCategories(new Set(allCategories));
    }
  }, [allCategories, visibleCategories.size]);

  // Toggle category visibility
  const toggleCategory = (cat: string) => {
    const newSet = new Set(visibleCategories);
    if (newSet.has(cat)) {
      newSet.delete(cat);
    } else {
      newSet.add(cat);
    }
    setVisibleCategories(newSet);
  };

  // Calculate chart data
  const chartData = useMemo(() => {
    // 1. Calculate max values for each category (for normalization)
    const maxValues: Record<string, number> = {};
    allCategories.forEach(cat => maxValues[cat] = 0);
    
    data.forEach(item => {
      if (item.Count > maxValues[item.Category]) {
        maxValues[item.Category] = item.Count;
      }
    });

    // 2. Group by date and normalize if needed
    const grouped: Record<string, any> = {};
    
    data.forEach((item) => {
      if (!grouped[item.Date]) {
        grouped[item.Date] = { Date: item.Date };
      }
      
      let value = item.Count;
      if (isNormalized) {
        const max = maxValues[item.Category] || 1; // Avoid division by zero
        value = (item.Count / max) * 100;
      }
      
      grouped[item.Date][item.Category] = value;
    });

    return Object.values(grouped).sort(
      (a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime()
    );
  }, [data, isNormalized, allCategories]);

  return (
    <div className="w-full bg-[#0A0A15]/50 rounded-xl border border-[#1F1F30] backdrop-blur-sm flex flex-col">
      {/* Controls Header */}
      <div className="p-4 border-b border-[#1F1F30] flex flex-wrap gap-4 justify-between items-center">
        
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {allCategories.map((cat, index) => {
            const color = COLORS[index % COLORS.length];
            const isVisible = visibleCategories.has(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`
                  px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-2 border
                  ${isVisible 
                    ? `bg-[${color}]/10 border-[${color}]/30 text-white` 
                    : "bg-transparent border-[#333] text-gray-500 opacity-60 hover:opacity-100"}
                `}
                style={{
                  backgroundColor: isVisible ? `${color}20` : 'transparent',
                  borderColor: isVisible ? color : '#333',
                  color: isVisible ? color : '#666'
                }}
              >
                <div 
                  className={`w-2 h-2 rounded-full transition-colors`}
                  style={{ backgroundColor: isVisible ? color : '#666' }}
                />
                {t(`categories.${cat}`)}
                {isVisible && <Check className="w-3 h-3 ml-1" />}
              </button>
            )
          })}
        </div>

        {/* Normalization Toggle */}
        <button
          onClick={() => setIsNormalized(!isNormalized)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all border ${
            isNormalized 
              ? "bg-[#00F3FF]/20 text-[#00F3FF] border-[#00F3FF]" 
              : "bg-[#1F1F30] text-gray-400 border-[#333] hover:text-white"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {isNormalized ? t('normalized_mode') : t('raw_mode')}
        </button>
      </div>

      {/* Chart */}
      <div className="w-full h-[500px] p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              {allCategories.map((cat, index) => (
                <linearGradient
                  key={cat}
                  id={`color-${index}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={COLORS[index % COLORS.length]}
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLORS[index % COLORS.length]}
                    stopOpacity={0}
                  />
                </linearGradient>
              ))}
            </defs>
            <XAxis
              dataKey="Date"
              stroke="#666"
              tick={{ fill: "#666" }}
              tickLine={false}
            />
            <YAxis 
              stroke="#666" 
              tick={{ fill: "#666" }} 
              tickLine={false} 
              domain={isNormalized ? [0, 100] : ['auto', 'auto']}
              tickFormatter={(value) => isNormalized ? `${value}%` : value}
            />
            <CartesianGrid strokeDasharray="3 3" stroke="#1F1F30" vertical={false} />
            <Tooltip content={<CustomTooltip isNormalized={isNormalized} />} />
            
            {allCategories.map((cat, index) => {
              if (!visibleCategories.has(cat)) return null;
              
              return (
                <Area
                  key={cat}
                  type="monotone"
                  dataKey={cat}
                  stroke={COLORS[index % COLORS.length]}
                  fillOpacity={1}
                  fill={`url(#color-${index})`}
                  strokeWidth={2}
                  activeDot={{
                    r: 6,
                    fill: "#fff",
                    stroke: COLORS[index % COLORS.length],
                    strokeWidth: 2,
                  }}
                  animationDuration={500}
                />
              )
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
