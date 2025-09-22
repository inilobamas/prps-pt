"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Bell, ExternalLink } from "lucide-react"
import { formatIDR, cn } from "@/lib/utils"
import { toast } from "sonner"

interface ClientEarning {
  id: string
  clientName: string
  packageName: string
  sessionsUsed: number
  totalSessions: number
  totalAmount: number
  lastAttended: string
  status: 'active' | 'completed' | 'expired'
}

interface PTClientEarningsTableProps {
  earnings: ClientEarning[]
  onRemindClient: (clientId: string, clientName: string) => Promise<void>
}

export function PTClientEarningsTable({ earnings, onRemindClient }: PTClientEarningsTableProps) {
  const [remindingClients, setRemindingClients] = useState<Set<string>>(new Set())

  const handleRemind = async (clientId: string, clientName: string) => {
    setRemindingClients(prev => new Set(prev).add(clientId))
    
    try {
      await onRemindClient(clientId, clientName)
      toast.success(`Reminder berhasil dikirim ke ${clientName}`)
    } catch (error) {
      toast.error(`Gagal mengirim reminder ke ${clientName}`)
    } finally {
      setRemindingClients(prev => {
        const newSet = new Set(prev)
        newSet.delete(clientId)
        return newSet
      })
    }
  }

  const formatLastAttended = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getProgressColor = (used: number, total: number) => {
    const percentage = (used / total) * 100
    if (percentage >= 80) return "text-orange-600 dark:text-orange-400"
    if (percentage >= 60) return "text-yellow-600 dark:text-yellow-400"
    return "text-green-600 dark:text-green-400"
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Aktif</Badge>
      case 'completed':
        return <Badge variant="secondary">Selesai</Badge>
      case 'expired':
        return <Badge variant="destructive">Expired</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pendapatan per Klien</CardTitle>
        <CardDescription>
          Detail paket dan progress klien
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Klien</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead className="text-center">Progress</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Terakhir Hadir</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {earnings.map((earning) => (
                <TableRow key={earning.id}>
                  <TableCell className="font-medium">
                    {earning.clientName}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px]">
                      <div className="truncate font-medium text-sm">
                        {earning.packageName}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="space-y-1">
                      <div className={cn(
                        "font-medium text-sm",
                        getProgressColor(earning.sessionsUsed, earning.totalSessions)
                      )}>
                        {earning.sessionsUsed}/{earning.totalSessions}
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-green-600 dark:bg-green-400 h-1.5 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${Math.min((earning.sessionsUsed / earning.totalSessions) * 100, 100)}%` 
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium text-green-600 dark:text-green-400">
                    {formatIDR(earning.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatLastAttended(earning.lastAttended)}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {getStatusBadge(earning.status)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex gap-2 justify-center">
                      {earning.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemind(earning.id, earning.clientName)}
                          disabled={remindingClients.has(earning.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Bell className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        asChild
                      >
                        <a href={`/pt/clients/${earning.id}`}>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {earnings.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Belum ada data pendapatan</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}