'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

interface BankrollChartProps {
  data: { date: string; bankroll: number }[]
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111118] border border-[#2a2a3e] rounded-lg px-3 py-2 text-xs font-mono">
        <p className="text-[#6b7280] mb-1">{label}</p>
        <p className="text-[#2ecc71]">{formatCurrency(payload[0].value)}</p>
      </div>
    )
  }
  return null
}

export default function BankrollChart({ data }: BankrollChartProps) {
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center h-40 text-[#3a3a4e] text-sm font-mono">
        Not enough data to chart yet
      </div>
    )
  }

  const min = Math.min(...data.map((d) => d.bankroll))
  const max = Math.max(...data.map((d) => d.bankroll))
  const padding = (max - min) * 0.1 || 50

  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'DM Mono' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'DM Mono' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
          domain={[min - padding, max + padding]}
          width={45}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="bankroll"
          stroke="#2ecc71"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#2ecc71', strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
