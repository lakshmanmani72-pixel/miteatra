import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

async function fetchUserProfile(userId) {
  if (!userId) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return null;
  }

  return data;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncSession = useCallback(async (nextSession) => {
    setSession(nextSession ?? null);
    const currentUser = nextSession?.user ?? null;
    setUser(currentUser);

    if (currentUser?.id) {
      const userProfile = await fetchUserProfile(currentUser.id);
      setProfile(userProfile);
    } else {
      setProfile(null);
      try {
        sessionStorage.removeItem("miteatra-verified-role");
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (!error) {
      await syncSession(data.session);
    }
  }, [syncSession]);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const { data } = await supabase.auth.getSession();
        if (active) {
          await syncSession(data?.session ?? null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (active) {
          syncSession(nextSession).finally(() => {
            if (active) setLoading(false);
          });
        }
      }
    );

    return () => {
      active = false;
      subscription?.subscription?.unsubscribe();
    };
  }, [syncSession]);

  let verifiedRole = null;
  try {
    verifiedRole = sessionStorage.getItem("miteatra-verified-role");
  } catch {
    verifiedRole = null;
  }

  const role =
    profile?.role ||
    user?.user_metadata?.role ||
    user?.app_metadata?.role ||
    (user ? verifiedRole || "student" : null);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        loading,
        refreshAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

