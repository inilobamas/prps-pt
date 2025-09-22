"use client"

import { useState } from "react"
import { useMeasurements } from "@/hooks/use-measurements"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, BarChart3 } from "lucide-react"

interface ClientChartsProps {
  clientId: string
}

// Mock chart data - in real app this would be processed from measurements
const mockWeightData = [
  { date: '2024-01-01', weight: 78, week: 'Week 1' },
  { date: '2024-01-08', weight: 76.5, week: 'Week 2' },
  { date: '2024-01-15', weight: 75.8, week: 'Week 3' },
  { date: '2024-01-22', weight: 75.2, week: 'Week 4' },
  { date: '2024-01-29', weight: 74.8, week: 'Week 5' },
  { date: '2024-02-05', weight: 74.5, week: 'Week 6' },
  { date: '2024-02-12', weight: 74.0, week: 'Week 7' },
  { date: '2024-02-19', weight: 73.5, week: 'Week 8' },
]

const mockStrengthData = [
  { exercise: 'Bench Press', week1: 80, week4: 90, week8: 100 },
  { exercise: 'Squat', week1: 100, week4: 110, week8: 125 },
  { exercise: 'Deadlift', week1: 120, week4: 135, week8: 150 },
  { exercise: 'OHP', week1: 50, week4: 55, week8: 62.5 },
]

const mockBodyFatData = [
  { month: 'Jan', bodyFat: 18.5 },
  { month: 'Feb', bodyFat: 17.2 },
  { month: 'Mar', bodyFat: 16.8 },
  { month: 'Apr', bodyFat: 16.1 },
]

export function ClientCharts({ clientId }: ClientChartsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly'>('weekly')
  const [selectedMetric, setSelectedMetric] = useState<'weight' | 'strength' | 'bodyFat'>('weight')
  
  const { data: measurementsData, isLoading } = useMeasurements({ clientId })

  const renderChart = () => {
    switch (selectedMetric) {
      case 'weight':
        return (
          <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
            <LineChart data={mockWeightData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" opacity={0.5} />
              <XAxis 
                dataKey={selectedPeriod === 'weekly' ? 'week' : 'date'} 
                fontSize={12}
              />
              <YAxis 
                domain={['dataMin - 2', 'dataMax + 2']}
                fontSize={12}
              />
              <Tooltip 
                labelFormatter={(label) => `${label}`}
                formatter={(value: number) => [`${value} kg`, 'Weight']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="weight" 
                stroke="#22c55e" 
                strokeWidth={3}
                dot={{ fill: '#22c55e', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 6, fill: '#22c55e' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )
      
      case 'strength':
        return (
          <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
            <BarChart data={mockStrengthData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" opacity={0.5} />
              <XAxis dataKey="exercise" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip 
                formatter={(value: number) => [`${value} kg`, '']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Legend 
                wrapperStyle={{ 
                  fontSize: '12px',
                  paddingTop: '10px'
                }}
              />
              <Bar dataKey="week1" fill="#94a3b8" name="Week 1" radius={[2, 2, 0, 0]} />
              <Bar dataKey="week4" fill="#22c55e" name="Week 4" radius={[2, 2, 0, 0]} />
              <Bar dataKey="week8" fill="#16a34a" name="Week 8" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )
      
      case 'bodyFat':
        return (
          <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
            <LineChart data={mockBodyFatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" opacity={0.5} />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} fontSize={12} />
              <Tooltip 
                formatter={(value: number) => [`${value}%`, 'Body Fat']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="bodyFat" 
                stroke="#22c55e" 
                strokeWidth={3}
                dot={{ fill: '#22c55e', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 6, fill: '#22c55e' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )
    }
  }

  const getTrendInfo = () => {
    switch (selectedMetric) {
      case 'weight':
        const weightChange = mockWeightData[mockWeightData.length - 1].weight - mockWeightData[0].weight
        return {
          change: weightChange,
          unit: 'kg',
          isPositive: weightChange < 0, // For weight loss, negative is positive
          period: '8 weeks'
        }
      case 'strength':
        return {
          change: 25,
          unit: '% avg increase',
          isPositive: true,
          period: '8 weeks'
        }
      case 'bodyFat':
        const bodyFatChange = mockBodyFatData[mockBodyFatData.length - 1].bodyFat - mockBodyFatData[0].bodyFat
        return {
          change: Math.abs(bodyFatChange),
          unit: '% reduced',
          isPositive: bodyFatChange < 0,
          period: '4 months'
        }
    }
  }

  const trendInfo = getTrendInfo()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">Loading charts...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col space-y-3 sm:space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
          <Select value={selectedMetric} onValueChange={(value: 'weight' | 'strength' | 'bodyFat') => setSelectedMetric(value)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weight">Weight Progress</SelectItem>
              <SelectItem value="strength">Strength Gains</SelectItem>
              <SelectItem value="bodyFat">Body Composition</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedPeriod} onValueChange={(value: 'weekly' | 'monthly') => setSelectedPeriod(value)}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Trend Badge */}
        <Badge 
          variant={trendInfo.isPositive ? "default" : "secondary"} 
          className="flex items-center gap-1 text-xs sm:text-sm px-2 py-1 w-fit"
        >
          {trendInfo.isPositive ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {trendInfo.change > 0 ? '+' : ''}{trendInfo.change} {trendInfo.unit} ({trendInfo.period})
        </Badge>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5" />
            {selectedMetric === 'weight' && 'Weight Progress'}
            {selectedMetric === 'strength' && 'Strength Development'}
            {selectedMetric === 'bodyFat' && 'Body Composition'}
          </CardTitle>
          <CardDescription className="text-sm">
            {selectedPeriod === 'weekly' ? 'Week-by-week' : 'Month-by-month'} tracking and comparison
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          {renderChart()}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Best Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Week 7</div>
            <p className="text-xs text-muted-foreground">
              Highest improvement rate
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Consistency</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">
              Measurement adherence
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Goal Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">73%</div>
            <p className="text-xs text-muted-foreground">
              Target completion
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}