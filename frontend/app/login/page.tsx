import { LoginForm } from "@/components/login-form";
import { usesSupabase } from "@/lib/auth";

export default function Page() {
  return <LoginForm email={usesSupabase()} />;
}
