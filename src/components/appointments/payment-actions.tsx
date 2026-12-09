"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export function PaymentActions({
  appointmentId,
  appointmentStatus,
  paymentStatus,
  amount,
  canCancel,
  paymentConfigured,
  sessionId,
  canceled,
}: {
  appointmentId: string;
  appointmentStatus: string;
  paymentStatus?: string | null;
  amount: number;
  canCancel: boolean;
  paymentConfigured: boolean;
  sessionId?: string;
  canceled?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(canceled ? "El pago fue cancelado. Puedes reintentar o cancelar la cita." : "");
  const verified = useRef(false);

  useEffect(() => {
    if (!sessionId || verified.current) return;
    verified.current = true;
    async function verify() {
      setLoading(true);
      const response = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId, sessionId }),
      });
      const data = await response.json();
      setLoading(false);
      if (!response.ok) {
        setError(data.error ?? "No se pudo verificar el pago.");
        return;
      }
      if (data.paid) {
        setMessage("Pago confirmado. Tu cita está confirmada.");
        router.refresh();
      } else {
        setError("El pago aún no fue completado.");
      }
    }
    void verify();
  }, [appointmentId, sessionId, router]);

  async function checkout() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo iniciar el pago.");
      return;
    }
    window.location.href = data.checkoutUrl;
  }

  async function cancel() {
    setLoading(true);
    setError("");
    const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Cancelado desde la página de pago" }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo cancelar la cita.");
      return;
    }
    router.push("/dashboard/customer");
    router.refresh();
  }

  const paid = appointmentStatus === "CONFIRMED" || paymentStatus === "PAID";

  return (
    <div className="space-y-4">
      {message && <p className="flex items-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300"><CheckCircle2 className="h-4 w-4" /> {message}</p>}
      {error && <p className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"><XCircle className="h-4 w-4" /> {error}</p>}

      <div className="rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <p className="text-sm text-stone-500">Total a pagar</p>
        <p className="text-3xl font-semibold">{formatPrice(amount)}</p>
        <p className="mt-2 text-sm text-stone-500">Estado del pago: <span className="font-medium">{paymentStatus ?? "PENDING"}</span></p>
      </div>

      {paid ? (
        <p className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">
          Pago verificado correctamente. Tu cita está confirmada.
        </p>
      ) : appointmentStatus === "PENDING_PAYMENT" ? (
        <div className="space-y-3">
          {paymentConfigured ? (
            <Button onClick={checkout} disabled={loading} className="w-full">
              <CreditCard className="h-4 w-4" /> {loading ? "Procesando..." : "Pagar con Stripe"}
            </Button>
          ) : (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Stripe no está configurado en este entorno. Agrega las llaves de prueba en <code>.env.local</code> para completar el pago.
            </p>
          )}
          {canCancel && (
            <Button variant="outline" onClick={cancel} disabled={loading} className="w-full">
              Cancelar cita
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-stone-500">Esta cita ya no está pendiente de pago.</p>
      )}
    </div>
  );
}
