"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/profile/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: formData.get("currentPassword"),
        newPassword: formData.get("newPassword"),
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo cambiar la contraseña.");
      return;
    }
    setMessage("Contraseña actualizada correctamente.");
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {message && <p className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">{message}</p>}
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <div>
        <label className="mb-2 block text-sm font-medium">Contraseña actual</label>
        <Input name="currentPassword" type="password" required autoComplete="current-password" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Nueva contraseña</label>
        <Input name="newPassword" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      <Button variant="outline" disabled={loading}>{loading ? "Actualizando..." : "Cambiar contraseña"}</Button>
    </form>
  );
}
