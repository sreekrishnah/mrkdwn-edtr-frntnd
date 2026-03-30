"use client";
import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Settings, LogOut, PenBoxIcon, X, ChevronLeft, ChevronRight, Sparkles, Star, Zap, Cloud } from "lucide-react";

export default function SideBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Add mount check for animation
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const menuItems = [
    { path: "/pages/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" />, status: "active" },
    { path: "/pages/dashboard/favorites", label: "Favorites", icon: <Star className="w-5 h-5" />, status: "coming-soon" },
    { path: "/pages/dashboard/templates", label: "Templates", icon: <Zap className="w-5 h-5" />, status: "coming-soon" },
    { path: "/pages/dashboard/trash", label: "Trash", icon: <X className="w-5 h-5" />, status: "coming-soon" },
    { path: "/pages/dashboard/settings", label: "Settings", icon: <Settings className="w-5 h-5" />, status: "active" },
  ];

  const toggleSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const handleNavigation = (path) => {
    router.push(path);
    setIsMobileOpen(false); 
  };

  return (
    <>
      {/* Mobile Hamburger Icon */}
      <button
        onClick={toggleSidebar}
        className="sm:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-white/80 backdrop-blur-lg border border-gray-200/50 shadow-lg hover:bg-white/90 hover:shadow-xl transition-all duration-300 hover:scale-105 z-20"
      >
        {isMobileOpen ? null : <PenBoxIcon className="w-4 h-4 text-indigo-600" />}
      </button>

      {/* Backdrop for Mobile */}
      {isMobileOpen && (
        <div
          onClick={toggleSidebar}
          className="sm:hidden fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-all duration-300"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed sm:relative h-screen bg-white/50 backdrop-blur-2xl border-r border-white/40 shadow-2xl z-50
          ${isMounted ? 'transition-all duration-300 ease-in-out' : ''}
          ${isCollapsed ? 'w-20' : 'w-64'}
          ${isMobileOpen ? 'left-0' : '-left-full sm:left-0'}`}
      >
        {/* Transparent Base Overlay */}
        <div className="absolute inset-0 bg-indigo-50/10 pointer-events-none"></div>
        
        <div className="relative flex flex-col justify-between h-full">
          {/* Top Section */}
          <div>
            {/* Company Logo */}
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-start'} p-8`}>
              {!isCollapsed && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/40 backdrop-blur-3xl rounded-2xl flex items-center justify-center border border-white/60 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]">
                     <Sparkles size={24} className="text-indigo-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-black tracking-tighter text-gray-900">
                      Nexus<span className="text-indigo-600">.</span>
                    </h1>
                  </div>
                </div>
              )}
              
              {isCollapsed && (
                <div className="w-12 h-12 bg-white/40 backdrop-blur-3xl rounded-2xl flex items-center justify-center border border-white/60 shadow-lg">
                  <Sparkles size={24} className="text-indigo-600" />
                </div>
              )}
            </div>

            {/* Close Button for Mobile */}
            {isMobileOpen && (
              <button
                onClick={toggleSidebar}
                className="sm:hidden absolute top-4 right-4 p-2 hover:bg-white/70 rounded-xl transition-colors duration-200 backdrop-blur-sm border border-gray-200/50"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            )}

            {/* Navigation Menu */}
            <nav className="flex flex-col gap-2.5 px-4 mt-8">
              {menuItems.map((item, i) => (
                <button
                  key={i}
                  disabled={item.status === 'coming-soon'}
                  onClick={() => handleNavigation(item.path)}
                  className={`relative group flex items-center gap-3.5 p-3.5 rounded-2xl transition-all duration-300
                    ${pathname === item.path 
                      ? 'bg-indigo-600 text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)]' 
                      : item.status === 'coming-soon' 
                        ? 'opacity-40 cursor-not-allowed grayscale' 
                        : 'hover:bg-indigo-50/50 text-gray-500 hover:text-indigo-600'
                    }
                    ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <div className="relative">
                    {item.icon}
                  </div>
                  
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1">
                      <span className="text-[14px] font-bold tracking-tight">
                        {item.label}
                      </span>
                      {item.status === 'coming-soon' && (
                        <span className="text-[9px] font-black uppercase tracking-tighter bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-md">
                          Soon
                        </span>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Bottom Section */}
          <div className="p-4 border-t border-gray-200/30">
            <button
              onClick={() => {
                // Note: localStorage usage removed for Claude.ai artifact compatibility
                // In a real implementation, you would use localStorage here:
                // localStorage.removeItem("user");
                // localStorage.removeItem("updatedUser");
                router.push("/");
              }}
              className={`group relative flex items-center gap-3 p-3 w-full rounded-xl hover:bg-red-50/80 text-red-600 transition-all duration-300 hover:shadow-lg backdrop-blur-sm border border-transparent hover:border-red-200/50
                ${isCollapsed ? 'justify-center' : ''}`}
            >
              <LogOut className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
              {!isCollapsed && (
                <span className="font-medium transition-colors duration-200">Logout</span>
              )}
              
              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>

        {/* Bottom gradient line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-300 to-transparent"></div>
      </aside>
    </>
  );
}