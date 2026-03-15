const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Profile ─────────────────────────────────────────────
export interface Profile {
  id?: number;
  name: string;
  age: number;
  weight: number;
  height: number;
  body_fat: number;
  vegan: string;
  allergy: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const getProfile = () => apiFetch<Profile>("/api/profile");

export const saveProfile = (profile: Partial<Profile>) =>
  apiFetch<{ success: boolean; calories: number; protein: number; carbs: number; fat: number }>(
    "/api/profile",
    { method: "POST", body: JSON.stringify(profile) }
  );

// ── Meals ────────────────────────────────────────────────
export interface MealEntry {
  id: number;
  meal_type: string;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  log_date: string;
}

export const getMeals = (date?: string) => {
  const q = date ? `?date=${date}` : "";
  return apiFetch<MealEntry[]>(`/api/meals${q}`);
};

export const addMeal = (meal: Omit<MealEntry, "id" | "log_date"> & { log_date?: string }) =>
  apiFetch<MealEntry>("/api/meals", { method: "POST", body: JSON.stringify(meal) });

export const deleteMeal = (id: number) =>
  apiFetch<{ success: boolean }>(`/api/meals/${id}`, { method: "DELETE" });

// ── Predict ──────────────────────────────────────────────
export interface FoodResult {
  name: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
}

export const predictFood = (imageBase64: string) =>
  apiFetch<{ foods: FoodResult[]; total_calories: number }>("/api/predict", {
    method: "POST",
    body: JSON.stringify({ imageBase64 }),
  });

// ── Recommendations ──────────────────────────────────────
export interface MealRecommendation {
  meal: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const getRecommendations = (profile?: Partial<Profile>) =>
  apiFetch<{ recommendations: MealRecommendation[] }>("/api/recommendations", {
    method: "POST",
    body: JSON.stringify({ profile: profile ?? {} }),
  });

// ── Progress ─────────────────────────────────────────────
export interface DayData {
  day: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MacroData {
  name: string;
  value: number;
  color: string;
}

export interface ProgressData {
  weekly: DayData[];
  avg_calories: number;
  avg_protein: number;
  best_day: string;
  macro_split: MacroData[];
}

export const getProgress = () => apiFetch<ProgressData>("/api/progress");
