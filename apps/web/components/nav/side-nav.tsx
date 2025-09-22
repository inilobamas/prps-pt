"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Users, 
  Calendar, 
  Clock, 
  FileText, 
  Search,
  Home,
  Settings 
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

const ptNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/pt",
    icon: Home,
  },
  {
    title: "Clients",
    href: "/pt/clients",
    icon: Users,
  },
  {
    title: "Programs",
    href: "/pt/programs",
    icon: FileText,
  },
  {
    title: "Availability",
    href: "/pt/availability",
    icon: Clock,
  },
  {
    title: "Bookings",
    href: "/pt/bookings",
    icon: Calendar,
  },
  {
    title: "Discover PTs",
    href: "/discover/pts",
    icon: Search,
  },
]

interface SideNavProps {
  isOpen?: boolean
  onClose?: () => void
}

export function SideNav({ isOpen = true, onClose }: SideNavProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-14 z-50 h-[calc(100vh-3.5rem)] w-64 border-r bg-background transition-transform duration-300 md:relative md:top-0 md:h-screen md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex-1 overflow-auto py-4">
            <nav className="grid gap-1 px-2">
              {ptNavItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                
                return (
                  <Button
                    key={item.href}
                    asChild
                    variant={isActive ? "secondary" : "ghost"}
                    className="justify-start"
                    onClick={onClose}
                  >
                    <Link href={item.href}>
                      <Icon className="mr-2 h-4 w-4" />
                      {item.title}
                      {item.badge && (
                        <span className="ml-auto text-xs">{item.badge}</span>
                      )}
                    </Link>
                  </Button>
                )
              })}
            </nav>
          </div>
          
          <div className="border-t p-2">
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start"
              onClick={onClose}
            >
              <Link href="/settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}