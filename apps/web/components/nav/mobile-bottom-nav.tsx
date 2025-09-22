"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Calendar, FileText, User } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const clientNavItems: NavItem[] = [
  {
    title: "Home",
    href: "/me",
    icon: Home,
  },
  {
    title: "Programs",
    href: "/me/programs",
    icon: FileText,
  },
  {
    title: "Bookings",
    href: "/me/bookings",
    icon: Calendar,
  },
  {
    title: "Profile",
    href: "/me/profile",
    icon: User,
  },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <div className="grid grid-cols-4">
        {clientNavItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-2 px-1 text-xs transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="truncate">{item.title}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}