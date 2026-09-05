"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Aperture, ArrowRight, Globe2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginPanel({ connected }: { connected: boolean }) {
  const [message, setMessage] = useState("");
  const router = useRouter();

  const signInWithGoogle = async () => {
    if (!connected) {
      router.push("/onboarding");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/onboarding` },
    });
    if (error) setMessage(error.message);
  };

  return (
    <main className="login-shell">
      <div className="login-brand"><span>ELSEWHERE</span><Globe2 /><small>Your world</small></div>
      <section className="login-card">
        <span className="login-kicker">Start with the places you remember</span>
        <h1>Your life,<br /><em>remembered</em><br />by place.</h1>
        <p>Turn the photographs already on your phone into a living wall of cities and moments.</p>
        <button onClick={signInWithGoogle}><Aperture size={19} /> {connected ? "Continue with Google" : "Enter the demo"}<ArrowRight size={18} /></button>
        {!connected && <small>Supabase is not connected, so this opens the complete local demo.</small>}
        {message && <small className="form-error">{message}</small>}
      </section>
      <div className="login-photo login-photo--one" />
      <div className="login-photo login-photo--two" />
      <p className="login-note">build a wall<br />worth revisiting <span /></p>
    </main>
  );
}
