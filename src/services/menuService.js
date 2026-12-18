import { supabase } from "../lib/supabase";

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) throw error;

  return data;
}

export async function getAvailableMenuItems() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("is_available", true)
    .order("name");

  if (error) throw error;

  return data;
}

export async function getMenuItemsByCategory(categoryId) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("category_id", categoryId)
    .eq("is_available", true)
    .order("name");

  if (error) throw error;

  return data;
}

export async function getMenuItemById(itemId) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", itemId)
    .single();

  if (error) throw error;

  return data;
}