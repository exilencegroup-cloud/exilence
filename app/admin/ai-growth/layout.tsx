'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Folder, 
  Lightbulb, 
  BarChart3, 
  Settings,
  Menu,
  X,
  Zap
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/admin/ai-growth', icon: LayoutDashboard },
  { name: 'Case Studies', href: '/admin/ai-growth/case-studies', icon: Folder },
  { name: 'Topics', href: '/admin/ai-growth/topics', icon: Lightbulb },
  { name: 'Analytics', href: '/admin/ai-growth/analytics', icon: BarChart3 },
  { name: 'Settings', href: '/admin/ai-growth/settings', icon: Settings },
];

export default function AIGrowthAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Mobile sidebar */}
      <div className="lg:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-4 left-4 z-50 p-2 bg-[#1a1a1a] rounded-lg border border-[#2a2a2a]"
        >
          {sidebarOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#0a0a0a] border-r border-[#2a2a2a]
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-[#2a2a2a]">
            <Link href="/admin/ai-growth" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#40e0d0] to-[#20b2aa] flex items-center justify-center">
                <Zap className="w-4 h-4 text-[#0a0a0a]" />
              </div>
              <div>
                <h1 className="text-white font-semibold">AI Growth</h1>
                <p className="text-xs text-gray-500">Engine Dashboard</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-[#40e0d0]/10 text-[#40e0d0] border border-[#40e0d0]/20' 
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                    }
                  `}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-[#2a2a2a]">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#1a1a1a]">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-gray-400">Engine Active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:pl-64 min-h-screen">
        {children}
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
