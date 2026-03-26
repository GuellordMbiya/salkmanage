'use client'
import React, { useState, useEffect } from 'react';
import { NotificationBadge } from '../notifications/NotificationBadge';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { useNotifications } from '@/hooks/useNotifications';
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Bell, Search, User, LogOut, Settings, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { authService } from '../../lib/api'
import { useAuth } from '@/hooks/useAuth';

export default function Header() {
  const pathname = usePathname()
  const [search, setSearch] = useState('')
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth();
  const { user: currentUser } = useAuth();
  
  // Évite l'hydratation mismatch
  useEffect(() => {
    setMounted(true)
  }, [])
  
  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const { unreadCount } = useNotifications();
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background px-6 transition-colors duration-200">
      <div className="flex flex-1 items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-primary">
            {currentUser?.first_name} {currentUser?.last_name} <span className="text-muted-foreground">{currentUser?.role}</span>
          </h1>
        </div>
        
        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Rechercher des cotations, clients..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Bouton de changement de thème */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            className="relative"
            aria-label="Changer de thème"
          >
            {mounted && (
              <>
                <Sun className={`h-5 w-5 transition-all ${theme === 'dark' ? 'scale-0 rotate-90' : 'scale-100 rotate-0'}`} />
                <Moon className={`absolute h-5 w-5 transition-all ${theme === 'dark' ? 'scale-100 rotate-0' : 'scale-0 rotate-90'}`} />
              </>
            )}
          </Button>

          {/* <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-destructive"></span>
          </Button> */}

          <div className="flex items-center space-x-4">
              {/* Autres éléments du header */}
              <NotificationBadge
                count={unreadCount}
                onClick={() => setIsNotificationCenterOpen(true)}
              />
            </div>

          {/* ============ */}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Paramètres
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}