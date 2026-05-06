import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { User } from '@/models/User';
import { UserService } from '@/services/UserService';

const SESSION_KEY = 'session_user_id';

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void bootstrap();
  }, []);

  async function bootstrap() {
    await UserService.initialize();
    const savedId = await AsyncStorage.getItem(SESSION_KEY);
    if (savedId) {
      const found = await UserService.findById(savedId);
      setUser(found);
    }
    setIsLoading(false);
  }

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const found = await UserService.verify(email, password);
    if (!found) return false;
    await AsyncStorage.setItem(SESSION_KEY, found.id);
    setUser(found);
    return true;
  }, []);

  const register = useCallback(
    async (email: string, password: string, displayName?: string): Promise<void> => {
      const created = await UserService.create(email, password, 'user', displayName);
      await AsyncStorage.setItem(SESSION_KEY, created.id);
      setUser(created);
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
