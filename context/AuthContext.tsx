"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { User } from "@/types";

// 1. Definición de Estado y Acciones para useReducer
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: "AUTH_START" }
  | { type: "LOGIN_SUCCESS"; payload: { user: User; token: string } }
  | { type: "AUTH_FAILURE"; payload: string }
  | { type: "LOGOUT" };

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "AUTH_START":
      return { ...state, isLoading: true, error: null };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };
    case "AUTH_FAILURE":
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload,
      };
    case "LOGOUT":
      return {
        ...initialState,
      };
    default:
      return state;
  }
}

// 2. Tipado del Contexto
interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. Provider
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Restaurar sesión desde localStorage al recargar la página
  useEffect(() => {
    const storedUser = localStorage.getItem("marketlens_user");
    const storedToken = localStorage.getItem("marketlens_token");

    if (storedUser && storedToken) {
      try {
        const parsedUser: User = JSON.parse(storedUser);
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: { user: parsedUser, token: storedToken },
        });
      } catch {
        localStorage.removeItem("marketlens_user");
        localStorage.removeItem("marketlens_token");
      }
    }
  }, []);

  // Función de Login contra DummyJSON
  const login = async (
    username: string,
    password: string,
  ): Promise<boolean> => {
    dispatch({ type: "AUTH_START" });

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://dummyjson.com";
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          expiresInMins: 60,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Credenciales incorrectas");
      }

      const token = data.accessToken || data.token;
      const userData: User = {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        image: data.image,
      };

      localStorage.setItem("marketlens_user", JSON.stringify(userData));
      localStorage.setItem("marketlens_token", token);

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: userData, token },
      });

      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al iniciar sesión";
      dispatch({ type: "AUTH_FAILURE", payload: message });
      return false;
    }
  };

  // Función de Logout
  const logout = () => {
    localStorage.removeItem("marketlens_user");
    localStorage.removeItem("marketlens_token");
    dispatch({ type: "LOGOUT" });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 4. Hook personalizado para consumir el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
}
