import Link from "next/link"
import { Client } from "@/types/api"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Calendar, TrendingUp } from "lucide-react"

interface ClientCardProps {
  client: Client
}

export function ClientCard({ client }: ClientCardProps) {
  const adherenceRate = Math.floor(Math.random() * 40) + 60 // Mock adherence rate 60-100%
  const lastMeasurement = "2 days ago" // Mock last measurement
  const currentProgram = "Strength Building" // Mock current program

  return (
    <Link href={`/pt/clients/${client.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{client.name}</h3>
              <p className="text-sm text-muted-foreground truncate">{client.email}</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">Age</span>
              <p className="font-medium">{client.age || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Weight</span>
              <p className="font-medium">{client.weight ? `${client.weight}kg` : 'N/A'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <span className="text-muted-foreground">Last measured:</span>
              <span className="ml-auto">{lastMeasurement}</span>
            </div>
            
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-2 text-muted-foreground" />
              <span className="text-muted-foreground">Program:</span>
              <span className="ml-auto truncate">{currentProgram}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">7-day adherence</span>
            <Badge 
              variant={adherenceRate >= 80 ? "default" : adherenceRate >= 60 ? "secondary" : "destructive"}
              className="text-xs"
            >
              {adherenceRate}%
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}