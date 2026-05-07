import { supabase } from './supabase';

const FREE_CREDITS = 50;
const STORAGE_KEY = 'neurovia-credits';

export type CreditInfo = {
  total: number;
  used: number;
  remaining: number;
};

type LocalCreditData = {
  used: number;
};

const getLocalCreditData = (): LocalCreditData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { used: 0 };
};

const saveLocalCreditData = (data: LocalCreditData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const mapToCreditInfo = (used: number): CreditInfo => ({
  total: FREE_CREDITS,
  used,
  remaining: Math.max(0, FREE_CREDITS - used),
});

export const getCredits = async (userId?: string): Promise<CreditInfo> => {
  if (userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('credits_used')
      .eq('id', userId)
      .single();

    if (!error && data) {
      return mapToCreditInfo(data.credits_used ?? 0);
    }
  }

  return mapToCreditInfo(getLocalCreditData().used);
};

export const incrementCreditsUsed = async (userId?: string): Promise<CreditInfo> => {
  if (userId) {
    const { data: existing } = await supabase
      .from('profiles')
      .select('credits_used')
      .eq('id', userId)
      .single();

    const currentUsed = (existing?.credits_used ?? 0) + 1;

    const { error } = await supabase.from('profiles').upsert(
      { id: userId, credits_used: currentUsed },
      { onConflict: 'id' },
    );

    if (!error) return mapToCreditInfo(currentUsed);
  }

  const local = getLocalCreditData();
  local.used += 1;
  saveLocalCreditData(local);
  return mapToCreditInfo(local.used);
};

export const hasCreditsRemaining = (credits: CreditInfo): boolean => {
  return credits.remaining > 0;
};

export const initProfileCredits = async (userId: string): Promise<void> => {
  const { data } = await supabase.from('profiles').select('id').eq('id', userId).single();
  if (!data) {
    await supabase.from('profiles').insert({
      id: userId,
      credits_used: 0,
    });
  }
};
