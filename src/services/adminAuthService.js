import { supabase } from "../lib/supabase";

export async function loginAdmin(email, password) {
  const { data, error } = await supabase.functions.invoke("admin-login", {
    body: {
      email,
      password
    }
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (!data?.session?.access_token || !data?.session?.refresh_token) {
    throw new Error("Admin login failed. No valid session returned.");
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });

  if (sessionError) {
    throw sessionError;
  }

  if (data.user?.role !== "admin") {
    await supabase.auth.signOut();
    throw new Error("Unauthorized admin access");
  }

  return {
    user: data.user,
    session: sessionData.session
  };
}

export async function logoutAdmin() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export async function getCurrentAdmin() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", (await supabase.auth.getUser()).data.user?.id)
    .single();

  if (error) {
    throw error;
  }

  if (data.role !== "admin") {
    throw new Error("Unauthorized access");
  }

  return data;
}