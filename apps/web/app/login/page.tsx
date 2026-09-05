import { LoginPanel } from "@/components/login-panel";
import { hasSupabaseEnv } from "@/lib/supabase/config";

export default function LoginPage() {
  return <LoginPanel connected={hasSupabaseEnv} />;
}
