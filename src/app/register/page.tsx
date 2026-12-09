import { RegisterForm } from "@/components/forms/register-form";
import { Card } from "@/components/ui/card";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <Card className="p-8">
        <h1 className="text-2xl font-semibold">Crear cuenta</h1>
        <p className="mt-1 text-sm text-stone-500">Regístrate como cliente para reservar citas.</p>
        <div className="mt-6"><RegisterForm next={next} /></div>
      </Card>
    </div>
  );
}
