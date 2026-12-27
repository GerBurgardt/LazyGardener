"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PuntoHumedad } from "@/lib/historial";

interface Props {
  datos: PuntoHumedad[];
  umbralBajo: number;
  umbralAlto: number;
  nombre1: string;
  nombre2: string;
}

export default function GraficoHumedad({
  datos,
  umbralBajo,
  umbralAlto,
  nombre1,
  nombre2,
}: Props) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={datos} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="hora" interval={7} tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <ReferenceLine y={umbralBajo} stroke="#f87171" strokeDasharray="4 4" />
          <ReferenceLine y={umbralAlto} stroke="#60a5fa" strokeDasharray="4 4" />
          <Line
            type="monotone"
            dataKey="zona1"
            name={nombre1}
            unit="%"
            stroke="#16a34a"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="zona2"
            name={nombre2}
            unit="%"
            stroke="#d97706"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}