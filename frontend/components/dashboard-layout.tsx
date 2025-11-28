"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  ClipboardCheck,
  FolderKanban,
  Clock,
  DollarSign,
  MessageSquare,
  Users,
  LogOut,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isManager } = useAuth();
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['manager', 'engineer'] },
    {
      name: isManager ? 'All Attendance' : 'My Attendance',
      href: '/attendance',
      icon: ClipboardCheck,
      roles: ['manager', 'engineer'],
    },
    {
      name: isManager ? 'All Projects' : 'My Projects',
      href: '/projects',
      icon: FolderKanban,
      roles: ['manager', 'engineer'],
    },
    {
      name: isManager ? 'All Hours' : 'Log Hours',
      href: '/hours',
      icon: Clock,
      roles: ['manager', 'engineer'],
    },
    { name: 'Payments', href: '/payments', icon: DollarSign, roles: ['manager'] },
    {
      name: isManager ? 'All Feedback' : 'My Feedback',
      href: '/feedback',
      icon: MessageSquare,
      roles: ['manager', 'engineer'],
    },
    { name: 'Users', href: '/users', icon: Users, roles: ['manager'] },
  ];

  const filteredNavigation = navigation.filter((item) =>
    item.roles.includes(user?.role || 'engineer')
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-2 rounded-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">SEMP</h1>
              <p className="text-xs text-gray-500">Management Portal</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-purple-50 text-purple-700'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* User Profile & Logout */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-purple-100 p-2 rounded-full">
                <User className="w-5 h-5 text-purple-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline" size="sm" className="w-full">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64">
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
