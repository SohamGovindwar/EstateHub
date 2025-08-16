import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { authService, type User as ServiceUser, type UpdateProfileData } from "@/services/authService";

interface TokenPayload {
  id: string;
  email: string;
  role: string;
  exp: number;
  iat: number;
}

interface User {
  id: string;
  email: string;
  role: "user" | "agent" | "admin";
  name: string;
  phone?: string;
  avatar?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    phone: string,
    role: "user" | "agent"
  ) => Promise<void>;
  checkTokenValidity: () => boolean;
  logout: () => void;
  isLoading: boolean;
  fetchProfile: () => Promise<void>;
  updateProfile: (profileData: UpdateProfileData) => Promise<void>;
  profileLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const checkTokenValidity = (): boolean => {
    const token = localStorage.getItem("authToken");
    if (!token) return false;

    try {
      const decoded: TokenPayload = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      // Check if token is expired (with 5 minute buffer)
      if (decoded.exp < currentTime + 300) {
        console.warn("Token expired or expiring soon");
        logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Invalid token:", error);
      logout();
      return false;
    }
  };

  useEffect(() => {
    // Check for existing auth token on app start
    const storedToken = localStorage.getItem("authToken");
    const userData = localStorage.getItem("userData");

    if (storedToken && userData) {
      try {
        // Validate token first
        if (checkTokenValidity()) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        logout();
      }
    }
    setIsLoading(false);
  }, []);

  // Set up token validation interval
  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        if (!checkTokenValidity()) {
          console.warn("Token validation failed, logging out");
        }
      }, 60000); // Check every minute

      return () => clearInterval(interval);
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Login failed");
      }

      const data = await response.json();
      
      // Handle the specific API response structure: { success, message, data: { user, token } }
      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      const token = data.data?.token;
      const userData = data.data?.user;

      if (!token) {
        throw new Error('No token received from server');
      }

      if (!userData || !userData.id) {
        throw new Error('Invalid user data received from server');
      }

      localStorage.setItem("authToken", token);
      localStorage.setItem("userData", JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    phone: string,
    role: "user" | "agent"
  ) => {
    setIsLoading(true);
    try {
      const apiEndpoint =
        role === "agent"
          ? "http://localhost:5000/api/auth/register/agent"
          : "http://localhost:5000/api/auth/register/user";

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, phone }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Registration failed");
      }

      const data = await response.json();
      
      // Handle the same API response structure for registration
      if (!data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      const token = data.data?.token;
      const userData = data.data?.user;

      if (!token || !userData || !userData.id) {
        throw new Error('Invalid registration response from server');
      }

      localStorage.setItem("authToken", token);
      localStorage.setItem("userData", JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = async () => {
    if (!user || user.id === 'admin') return;
    
    setProfileLoading(true);
    try {
      const profileData = await authService.getProfile();
      setUser(profileData);
      localStorage.setItem("userData", JSON.stringify(profileData));
    } catch (error) {
      console.error("Error fetching profile:", error);
      // If token is invalid, logout
      if (error instanceof Error && error.message.includes('Authentication expired')) {
        logout();
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const updateProfile = async (profileData: UpdateProfileData) => {
    if (!user || user.id === 'admin') {
      throw new Error('Cannot update admin profile');
    }
    
    setProfileLoading(true);
    try {
      const updatedUser = await authService.updateProfile(profileData);
      setUser(updatedUser);
      localStorage.setItem("userData", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error instanceof Error && error.message.includes('Authentication expired')) {
        logout();
      }
      throw error;
    } finally {
      setProfileLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Error during logout:", error);
    }
    
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    setUser(null);
    console.log("User logged out");
  };

  const value = {
    user,
    login,
    register,
    logout,
    isLoading,
    checkTokenValidity,
    fetchProfile,
    updateProfile,
    profileLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
