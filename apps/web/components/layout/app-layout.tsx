"use client"

import { useState } from "react"
import { TopAppBar } from "@/components/nav/top-app-bar"
import { SideNav } from "@/components/nav/side-nav"
import { MobileBottomNav } from "@/components/nav/mobile-bottom-nav"

interface AppLayoutProps {
  children: React.ReactNode
  showBottomNav?: boolean
}

export function AppLayout({ children, showBottomNav = false }: AppLayoutProps) {
  const [sideNavOpen, setSideNavOpen] = useState(false)

  return (
    <div className="relative flex h-screen overflow-hidden">
      <SideNav 
        isOpen={sideNavOpen} 
        onClose={() => setSideNavOpen(false)} 
      />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopAppBar 
          onMenuClick={() => setSideNavOpen(!sideNavOpen)}
        />
        
        <main className="flex-1 overflow-auto">
          <div className={cn(
            "h-full",
            showBottomNav && "pb-16 md:pb-0"
          )}>
            {children}
          </div>
        </main>
      </div>
      
      {showBottomNav && <MobileBottomNav />}
    </div>
  )
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}