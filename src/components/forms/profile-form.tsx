"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProfileForm({ initial }: { initial: { name: string; phone: string } }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: formData.get("name"), phone: formData.get("phone") || "" }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo actualizar el perfil.");
      return;
    }
    setMessage("Perfil actualizado correctamente.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {message && <p className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">{message}</p>}
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div>
        <label className="mb-2 block text-sm font-medium">Nombre</label>
        <Input name="name" defaultValue={initial.name} required minLength={2} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Teléfono</label>
        <Input name="phone" defaultValue={initial.phone} type="tel" />
      </div>
      <Button disabled={loading}>{loading ? "Guardando..." : "Guardar perfil"}</Button>
    </form>
  );
}
