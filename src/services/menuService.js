import { supabase } from "../lib/supabase";

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) throw error;

  return data || [];
}

export async function getAllMenuItems() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("name");

  if (!error) {
    return data || [];
  }

  // Fallback if `name` column ordering is unavailable
  const fallback = await supabase.from("menu_items").select("*");
  if (fallback.error) throw fallback.error;
  return fallback.data || [];
}

export async function getAvailableMenuItems() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("is_available", true)
    .order("name");

  if (!error && data && data.length > 0) {
    return data;
  }

  // If `is_available` is null, named `available`, or filtering returned empty,
  // fetch all rows and filter out explicitly unavailable items.
  const allItems = await getAllMenuItems();
  return allItems.filter(
    (item) => item.is_available !== false && item.available !== false
  );
}

export async function getMenuItemsByCategory(categoryId) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("category_id", categoryId)
    .eq("is_available", true)
    .order("name");

  if (error) throw error;

  return data || [];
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

export async function createCategory(name) {
  const { data, error } = await supabase
    .from("categories")
    .insert({ name })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function createMenuItem(itemData) {
  const { data, error } = await supabase
    .from("menu_items")
    .insert(itemData)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function updateMenuItem(itemId, updates) {
  const { data, error } = await supabase
    .from("menu_items")
    .update(updates)
    .eq("id", itemId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function deleteMenuItem(itemId) {
  const { error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", itemId);

  if (error) throw error;
}
