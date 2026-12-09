import { Card } from "@/components/ui/card";
import { PasswordForm } from "@/components/forms/password-form";
import { ProfileForm } from "@/components/forms/profile-form";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser("/login");
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-semibold">Mi perfil</h1>
        <p className="text-stone-500">Actualiza tu información personal y contraseña.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Información personal</h2>
          <ProfileForm initial={{ name: user.name, phone: user.phone ?? "" }} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Seguridad</h2>
          <PasswordForm />
        </Card>
      </div>
    </div>
  );
}
