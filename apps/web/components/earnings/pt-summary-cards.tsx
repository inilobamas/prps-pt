"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, CheckCircle, Clock } from "lucide-react"
import { formatIDR } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface PTSummaryCardsProps {
  totalEarnings: number
  sessionsSold: number
  sessionsUsed: number
  sessionsRemaining: number
}

export function PTSummaryCards({
  totalEarnings,
  sessionsSold,
  sessionsUsed,
  sessionsRemaining,
}: PTSummaryCardsProps) {
  const usagePercentage = Math.round((sessionsUsed / sessionsSold) * 100)

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatIDR(totalEarnings)}
          </div>
          <p className="text-xs text-muted-foreground">
            Bulan ini
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sesi Terjual</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{sessionsSold}</div>
          <p className="text-xs text-muted-foreground">
            Total paket
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sesi Terpakai</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {sessionsUsed}
          </div>
          <p className="text-xs text-muted-foreground">
            {usagePercentage}% dari total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sesi Tersisa</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={cn(
            "text-2xl font-bold",
            sessionsRemaining > 5 ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"
          )}>
            {sessionsRemaining}
          </div>
          <p className="text-xs text-muted-foreground">
            Belum digunakan
          </p>
        </CardContent>
      </Card>
    </div>
  )
}