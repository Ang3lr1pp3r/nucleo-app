import { useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { FOODS } from '../data/foods';
import { FoodEntry, FoodItem } from '../types';
import { newUid } from '../lib/generator';

export const NUTRITION_KEYS = ['nucleo_food_log_v1', 'nucleo_custom_foods_v1', 'nucleo_water_v1', 'nucleo_water_goal_v1'];

/** Registro de comidas, alimentos propios y agua. */
export function useNutritionState() {
  const [foodLog, setFoodLog] = useLocalStorage<FoodEntry[]>('nucleo_food_log_v1', []);
  const [customFoods, setCustomFoods] = useLocalStorage<FoodItem[]>('nucleo_custom_foods_v1', []);
  const [water, setWater] = useLocalStorage<Record<string, number>>('nucleo_water_v1', {});
  /** null = automático según el peso. */
  const [waterGoalPref, setWaterGoalPref] = useLocalStorage<number | null>('nucleo_water_goal_v1', null);

  const allFoods = useMemo(() => [...customFoods, ...FOODS], [customFoods]);
  const foodById = useMemo(() => Object.fromEntries(allFoods.map((f) => [f.id, f])) as Record<string, FoodItem>, [allFoods]);

  const addFoodEntry = useCallback((e: Omit<FoodEntry, 'id'>) => setFoodLog((prev) => [...prev, { ...e, id: newUid('fd') }]), [setFoodLog]);
  const addFoodEntries = useCallback(
    (list: Omit<FoodEntry, 'id'>[]) => setFoodLog((prev) => [...prev, ...list.map((e) => ({ ...e, id: newUid('fd') }))]),
    [setFoodLog]
  );
  const updateFoodEntry = useCallback(
    (id: string, patch: Partial<FoodEntry>) => setFoodLog((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    [setFoodLog]
  );
  const removeFoodEntry = useCallback((id: string) => setFoodLog((prev) => prev.filter((e) => e.id !== id)), [setFoodLog]);

  const addCustomFood = useCallback(
    (f: Omit<FoodItem, 'id' | 'cat'>) => {
      const food: FoodItem = { ...f, id: newUid('mi'), cat: 'propios' };
      setCustomFoods((prev) => [food, ...prev]);
      return food;
    },
    [setCustomFoods]
  );
  const removeCustomFood = useCallback((id: string) => setCustomFoods((prev) => prev.filter((f) => f.id !== id)), [setCustomFoods]);

  const setWaterFor = useCallback(
    (date: string, glasses: number) => setWater((prev) => ({ ...prev, [date]: Math.max(0, Math.min(30, glasses)) })),
    [setWater]
  );

  return {
    foodLog,
    setFoodLog,
    addFoodEntry,
    addFoodEntries,
    updateFoodEntry,
    removeFoodEntry,
    customFoods,
    addCustomFood,
    removeCustomFood,
    allFoods,
    foodById,
    water,
    setWaterFor,
    waterGoalPref,
    setWaterGoalPref
  };
}
