import Link from "next/link";
import { Scissors } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white py-8 dark:border-stone-800 dark:bg-stone-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-200">
          <Scissors className="h-4 w-4 text-amber-600" /> BarberGo
        </div>
        <div className="flex gap-4">
          <Link href="/barbershops" className="hover:text-stone-900 dark:hover:text-white">Barberías</Link>
          <Link href="/login" className="hover:text-stone-900 dark:hover:text-white">Ingresar</Link>
          <Link href="/register" className="hover:text-stone-900 dark:hover:text-white">Registro</Link>
        </div>
      </div>
    </footer>
  );
}
