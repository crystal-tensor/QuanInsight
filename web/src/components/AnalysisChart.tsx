"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface AnalysisChartProps {
  data: { word: string; count: number }[];
}

export default function AnalysisChart({ data }: AnalysisChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F1F30" />
          <XAxis
            dataKey="word"
            stroke="#888888"
            tick={{ fontSize: 12 }}
            interval={0}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis stroke="#888888" tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0A0A15",
              borderColor: "#1F1F30",
              color: "#E0E0E0",
            }}
            itemStyle={{ color: "#BC13FE" }}
            cursor={{ fill: "#1F1F30", opacity: 0.5 }}
          />
          <Bar dataKey="count" fill="#BC13FE" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
