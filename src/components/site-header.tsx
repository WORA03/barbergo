"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, Scissors, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HeaderUser = {
  name: string;
  email: string;
  role: string;
} | null;

export function SiteHeader({ user }: { user: HeaderUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const links = [
    { href: "/", label: "Inicio" },
    { href: "/barbershops", label: "Barberías" },
    ...(user ? [{ href: "/dashboard", label: "Dashboard" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-stone-900 dark:text-stone-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-600 text-white">
            <Scissors className="h-4 w-4" />
          </span>
          BarberGo
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate text-sm text-stone-600 dark:text-stone-300">{user.name}</span>
              <Button variant="outline" size="sm" onClick={logout} disabled={loading}>
                <LogOut className="h-4 w-4" /> Salir
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
                Iniciar sesión
              </Link>
              <Link href="/register">
                <Button size="sm">Registrarse</Button>
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Abrir menú">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className={cn("border-t border-stone-200 px-4 py-4 md:hidden dark:border-stone-800")}>
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-stone-700 dark:text-stone-200" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <Button variant="outline" onClick={logout} disabled={loading}>
                <LogOut className="h-4 w-4" /> Cerrar sesión
              </Button>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Iniciar sesión</Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Registrarse</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
