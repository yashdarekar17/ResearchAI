"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  LogIn,
  LogOut,
  ChevronDown,
  User as UserIcon,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export type NavSection = "dashboard" | "documents" | "history";

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems: { id: NavSection; label: string }[] = [
    { id: "dashboard", label: "Overview" },
    { id: "documents", label: "Library" },
    { id: "history", label: "Conversations" },
  ];

  const handleNavClick = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#ECECEC] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-8xl items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Minimal Brand */}
        <Link
          href="/"
          onClick={() => handleNavClick("dashboard")}
          className="flex items-center gap-2.5 group"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D0D0D] text-white transition-transform group-hover:scale-105">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
            ResearchAI
          </span>
        </Link>

        {/* Center: Clean Editorial Nav */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-[13px] font-medium transition-colors ${isActive
                  ? "text-[#0D0D0D]"
                  : "text-[#6E6E80] hover:text-[#0D0D0D]"
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Account / Sign In */}
        <div className="hidden md:flex items-center">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white pl-1.5 pr-3 py-1 text-xs font-medium text-[#0D0D0D] transition-colors hover:bg-[#F7F7F8]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0D0D0D] text-[11px] font-medium text-white">
                  {(user.name || user.email).charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[130px] truncate">{user.name || user.email}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6E6E80]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5E5E5] bg-white p-1.5 shadow-lg">
                  <div className="border-b border-[#F2F2F2] px-3 py-2">
                    <p className="truncate text-xs font-semibold text-[#0D0D0D]">
                      {user.name || "Researcher"}
                    </p>
                    <p className="truncate text-[11px] text-[#6E6E80]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="md:hidden rounded-lg p-2 text-[#5D5D67] hover:bg-[#F7F7F8]"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#ECECEC] bg-white px-4 py-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium ${activeSection === item.id
                ? "bg-[#F7F7F8] text-[#0D0D0D]"
                : "text-[#6E6E80] hover:bg-[#F7F7F8]"
                }`}
            >
              {item.label}
            </button>
          ))}
          <div className="border-t border-[#ECECEC] pt-2">
            {user ? (
              <div className="flex items-center justify-between px-3 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <UserIcon className="h-3.5 w-3.5 text-[#6E6E80] shrink-0" />
                  <span className="truncate text-xs text-[#0D0D0D]">{user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Log out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0D0D0D] px-3 py-2 text-xs font-medium text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
