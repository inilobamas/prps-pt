import Link from "next/link"
import { Client } from "@/types/api"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"

interface ClientListProps {
  clients: Client[]
}

export function ClientList({ clients }: ClientListProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Last Measurement</TableHead>
            <TableHead>Current Program</TableHead>
            <TableHead>7-day Adherence</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => {
            const adherenceRate = Math.floor(Math.random() * 40) + 60 // Mock adherence rate
            const lastMeasurement = "2 days ago" // Mock last measurement
            const currentProgram = "Strength Building" // Mock current program
            
            return (
              <TableRow key={client.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{client.name}</div>
                    <div className="text-sm text-muted-foreground">{client.email}</div>
                  </div>
                </TableCell>
                <TableCell>{client.age || 'N/A'}</TableCell>
                <TableCell>{lastMeasurement}</TableCell>
                <TableCell>{currentProgram}</TableCell>
                <TableCell>
                  <Badge 
                    variant={adherenceRate >= 80 ? "default" : adherenceRate >= 60 ? "secondary" : "destructive"}
                  >
                    {adherenceRate}%
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/pt/clients/${client.id}`}>
                      <Eye className="w-4 h-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}