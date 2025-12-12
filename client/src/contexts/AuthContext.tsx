import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User } from "@shared/types/user";

const MOCK_USER: User = {
  _id: '1',
  email: 'admin@rostermate.com',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

type AuthContextType = {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [user, setUser] = useState<User | null>(MOCK_USER);

  const login = async (email: string, password: string) => {
    setUser(MOCK_USER);
    setIsAuthenticated(true);
  };

  const register = async (email: string, password: string) => {
    setUser(MOCK_USER);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

