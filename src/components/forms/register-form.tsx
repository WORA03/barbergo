"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterForm({ next = "/dashboard/customer" }: { next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
        phone: formData.get("phone") || undefined,
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo crear la cuenta.");
      if (data.details) setFieldErrors(data.details);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div>
        <label htmlFor="register-name" className="mb-2 block text-sm font-medium">Nombre completo</label>
        <Input id="register-name" name="name" required minLength={2} autoComplete="name" />
        {fieldErrors.name?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>}
      </div>
      <div>
        <label htmlFor="register-email" className="mb-2 block text-sm font-medium">Correo electrónico</label>
        <Input id="register-email" name="email" type="email" required autoComplete="email" />
        {fieldErrors.email?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>}
      </div>
      <div>
        <label htmlFor="register-phone" className="mb-2 block text-sm font-medium">Teléfono</label>
        <Input id="register-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="register-password" className="mb-2 block text-sm font-medium">Contraseña</label>
        <Input id="register-password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        {fieldErrors.password?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.password[0]}</p>}
      </div>
      <Button className="w-full" disabled={loading}>{loading ? "Creando cuenta..." : "Crear cuenta"}</Button>
      <p className="text-center text-sm text-stone-500">
        ¿Ya tienes cuenta? <Link href="/login" className="text-amber-700 hover:underline">Inicia sesión</Link>
      </p>
    </form>
  );
}
