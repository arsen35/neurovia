const DEMO_USER_KEY = 'neurovia-demo-user';

export type DemoUser = {
  id: string;
  email: string;
  name: string;
};

export const getDemoUser = (): DemoUser | null => {
  try {
    const stored = localStorage.getItem(DEMO_USER_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
};

export const setDemoUser = (user: DemoUser) => {
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
};

export const clearDemoUser = () => {
  localStorage.removeItem(DEMO_USER_KEY);
};

export const isDemoMode = (): boolean => {
  return !!getDemoUser();
};

export const createDemoUser = (email: string, name: string): DemoUser => {
  const user: DemoUser = {
    id: `demo_${crypto.randomUUID()}`,
    email,
    name: name || email.split('@')[0],
  };
  setDemoUser(user);
  return user;
};
