import { LoginForm } from "@/components/forms/login-form";
import { Card } from "@/components/ui/card";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <Card className="p-8">
        <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-stone-500">Accede a tu cuenta de BarberGo.</p>
        <div className="mt-6"><LoginForm next={next} /></div>
      </Card>
    </div>
  );
}
