"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Brain,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Map,
  Menu,
  User,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Session } from "next-auth";
import AuthNavLink from "@/components/AuthNavLink";
import { getHomeHref, getNavItems } from "@/lib/authNav";

const navIcons = {
  "Learning paths": Map,
  Tutorials: BookOpenCheck,
  Quizzes: Brain,
  Badges: Award,
  Dashboard: LayoutDashboard,
  Admin: ShieldCheck,
} as const;

export default function Navbar({ session }: { session: Session | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isAuthenticated = !!session;
  const homeHref = getHomeHref(isAuthenticated);
  const navItems = [
    ...getNavItems(isAuthenticated),
    ...(session?.user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const logOut = () => {
    signOut({ callbackUrl: "/" });
  };

  const closeMobileMenu = () => setIsOpen(false);

  return (
    <nav className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 text-foreground"
            onClick={closeMobileMenu}
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <BookOpen className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">SkillRoute</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = navIcons[item.label as keyof typeof navIcons];
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {Icon && <Icon className="size-4" />}
                  {item.label}
                </Link>
              );
            })}

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="ml-2 flex items-center gap-2 rounded-full border border-border px-3"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <User className="size-4" />
                    </span>
                    <span className="max-w-32 truncate">
                      {session?.user?.name || "Profile"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={logOut}>
                    <LogOut className="mr-2 size-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="ml-2">
                <AuthNavLink />
              </div>
            )}
          </div>

          <button
            className="inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-muted md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        <div
          className={`md:hidden overflow-hidden transition-all duration-200 ease-out ${
            isOpen ? "max-h-[28rem] border-t border-border pb-4 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="space-y-1 pt-3">
            {navItems.map((item) => {
              const Icon = navIcons[item.label as keyof typeof navIcons];
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {Icon && <Icon className="size-4" />}
                  {item.label}
                </Link>
              );
            })}
            {isAuthenticated ? (
              <button
                onClick={() => {
                  closeMobileMenu();
                  logOut();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4" />
                Log out
              </button>
            ) : (
              <div onClick={closeMobileMenu}>
                <AuthNavLink />
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
