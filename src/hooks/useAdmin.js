import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Admin status must be assigned in Supabase Auth app_metadata by a trusted
// administrator. Never trust user_metadata or a client-provided email flag.
function isAdministrator(user) {
  return user?.app_metadata?.role === "admin";
}

export function useAdmin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      setAuthenticated(!error && isAdministrator(data?.user));
      setLoading(false);
    }
    checkSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setAuthenticated(isAdministrator(session?.user));
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: "Unable to sign in. Check your credentials." };
    if (!isAdministrator(data?.user)) {
      await supabase.auth.signOut();
      setAuthenticated(false);
      return { success: false, error: "This account does not have administrator access." };
    }
    setAuthenticated(true);
    return { success: true };
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Admin logout error:", error);
    setAuthenticated(false);
  }

  return { authenticated, loading, login, logout };
}
