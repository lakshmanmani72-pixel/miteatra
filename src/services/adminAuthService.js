import { supabase } from "../lib/supabase";
import { extractEdgeFunctionError } from "./edgeFunctionError";

export async function loginAdmin(email, password) {
  const { data, error } = await supabase.functions.invoke("admin-login", {
    body: {
      email,
      password
    }
  });

  if (error || data?.error) {
    throw await extractEdgeFunctionError(
      error,
      data,
      "Admin login failed. Please check your credentials."
    );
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

  try {
    sessionStorage.setItem("miteatra-verified-role", "admin");
  } catch {
    // Ignore storage errors
  }

  return {
    user: data.user,
    session: sessionData.session
  };
}

export async function logoutAdmin() {
  try {
    sessionStorage.removeItem("miteatra-verified-role");
  } catch {
    // Ignore storage errors
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export async function getCurrentAdmin() {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData?.user?.id) {
    throw userError || new Error("No authenticated session");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", userData.user.id)
    .single();

  if (error) {
    throw error;
  }

  if (data.role !== "admin") {
    throw new Error("Unauthorized access");
  }

  return data;
}
