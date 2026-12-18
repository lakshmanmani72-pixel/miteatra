import { supabase } from "../lib/supabase";

export async function registerStudent(studentData) {
  const { data, error } = await supabase.functions.invoke("student-register", {
    body: {
      fullName: studentData.fullName,
      registerNumber: studentData.registerNumber,
      email: studentData.email,
      password: studentData.password
    }
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

export async function loginStudent(registerNumber, password) {
  const { data, error } = await supabase.functions.invoke("student-login", {
    body: {
      registerNumber,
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
    throw new Error("Login failed. No valid session returned.");
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });

  if (sessionError) {
    throw sessionError;
  }

  return sessionData;
}

export async function logoutStudent() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  return data.user;
}