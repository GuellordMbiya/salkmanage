import { ReactNode } from 'react'
// import Header from '@/components/layout/Header'
// import Sidebar from '@/components/layout/Sidebar'
import Header from '../components/layout/Header'
import Sidebar from '../components/layout/Sidebar'
import { Toaster } from 'sonner'

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main className="p-6">
          {children}
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}