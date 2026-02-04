import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

interface User {
  id: string;
  name: string;
  email: string;
  company_name: string; // Updated from 'company' to 'company_name'
  role: string;
  plan: string;
  token?: string; // Add token for session management
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (data: any) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      if (storedToken && storedUser) {
        // Here you might want to validate the token with the backend
        // For now, we'll just parse the stored user data
        const parsedUser = JSON.parse(storedUser);
        setUser({ ...parsedUser, token: storedToken });
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch("http://localhost:3001/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Login failed:", errorData.message);
      throw new Error(errorData.message || "Échec de la connexion");
    }

    const result = await response.json();
    console.log("Login successful:", result);

    const loggedInUser: User = {
      id: result.user.id.toString(),
      name: result.user.company_name, // Use company_name from backend
      email: result.user.email,
      company_name: result.user.company_name,
      role: "Admin", // Default role for now
      plan: "Pro", // Default plan for now
      token: result.token,
    };

    setUser(loggedInUser);
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(loggedInUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const signup = async (data: any) => {
    const response = await fetch("http://localhost:3001/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        company: data.company,
        sector: data.sector ?? null,
        size: data.size ?? null,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Signup failed:", errorData.message);
      throw new Error(errorData.message || "Échec de l'inscription");
    }

    const result = await response.json();
    console.log("Signup successful:", result);

    // After successful registration, log the user in immediately
    await login(data.email, data.password);
  };

  if (loading) {
    // You could render a loading spinner here
    return <div>Chargement de la session...</div>;
  }

  return (
    <AuthContext.Provider
      value={{ user, login, logout, signup, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
