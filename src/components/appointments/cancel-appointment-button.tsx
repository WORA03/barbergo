"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CancelAppointmentButton({ appointmentId, canCancel, label = "Cancelar cita" }: { appointmentId: string; canCancel: boolean; label?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    if (!confirm("¿Seguro que deseas cancelar esta cita?")) return;
    setLoading(true);
    setError("");
    const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Cancelado por el usuario" }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo cancelar la cita.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <Button variant="danger" size="sm" onClick={cancel} disabled={!canCancel || loading}>
        <XCircle className="h-4 w-4" /> {loading ? "Cancelando..." : label}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!canCancel && <p className="text-xs text-stone-500">La política de cancelación no permite cancelar esta cita.</p>}
    </div>
  );
}
