"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm({ next = "/dashboard" }: { next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo iniciar sesión.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div>
        <label htmlFor="login-email" className="mb-2 block text-sm font-medium">Correo electrónico</label>
        <Input id="login-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <label htmlFor="login-password" className="mb-2 block text-sm font-medium">Contraseña</label>
        <Input id="login-password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <Button className="w-full" disabled={loading}>{loading ? "Entrando..." : "Iniciar sesión"}</Button>
      <p className="text-center text-sm text-stone-500">
        ¿No tienes cuenta? <Link href="/register" className="text-amber-700 hover:underline">Regístrate</Link>
      </p>
    </form>
  );
}
