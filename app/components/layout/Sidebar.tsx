'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth';

import {
  LayoutDashboard,
  FileText,
  Users,
  Receipt,
  Settings,
  Calculator,
  BarChart3,
  HelpCircle,
  Menu,
  X,
  PlaneTakeoff, 
  Building2 
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    adminOnly: true,
  },
   {
    title: 'Departements',
    href: '/department',
    icon: Building2 ,
  },
   {
    title: 'Utilisateurs',
      href: '/users',
      icon: Users,
      adminOnly: true,
    },
  {
    title: 'Gestion des tâches',
      href: '/tasks',
      icon: Users,
      // adminOnly: true,
    },
  // {
  //   title: 'Cotations',
  //   href: '/quotations',
  //   icon: FileText,
  // },
  {
    title: 'Clients',
    href: '/clients',
    icon: Users,
  },
  {
    title: 'Factures',
    href: '/invoices',
    icon: Receipt,
  },
  // {
  //   title: 'Calculateur',
  //   href: '/calculator',
  //   icon: Calculator,
  // },
  // {
  //   title: 'Rapports',
  //   href: '/reports',
  //   icon: BarChart3,
  // },
  {
    title: 'Paramètres',
    href: '/settings',
    icon: Settings,
  },
  // {
  //   title: 'Aide',
  //   href: '/help',
  //   icon: HelpCircle,
  // },
]

export default function Sidebar() {
  const pathname = usePathname()
    const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false)
  const filteredNavigation = navItems.filter(
    (item) => !item.adminOnly || user?.role === 'ADMIN'
  );
  
  return (
    <>
      {/* Bouton menu mobile */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-primary text-white"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-64 border-r bg-background transition-transform',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
           
            {/* <span className="font-bold text-lg">SalkProduction</span> */}
             < i className="font-bold text-2xl text-blue-500">Salk</i>
             <span className="font-bold text-2xl -ml-2 ">Production</span>
          </Link>
        </div>        
        <nav className="flex-1 space-y-1 p-4">          
          {filteredNavigation.map((item) => {
          // {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
        
        <div className="border-t p-4">
          {/* <div className="rounded-lg bg-muted p-4">
            <h4 className="font-medium">Besoin d'aide ?</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Consultez notre guide ou contactez le support
            </p>
            <Button className="w-full mt-3" size="sm" asChild>
              <Link href="/help">Contact Support</Link>
            </Button>
          </div> */}
        </div>
      </aside>
    </>
  )
}