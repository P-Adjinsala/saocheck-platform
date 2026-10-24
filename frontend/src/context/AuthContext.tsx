import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, isApiError, onUnauthorized, tokenStore } from "../services/api";
import { clearApiCache } from "../services/useApiQuery";
import type { User, UserRole } from "../types/user";
import { useLanguage } from "./LanguageContext";

/*
 * Session de l'équipe SaoCheck.
 *
 * Au chargement, un jeton enregistré est vérifié auprès de l'API (/auth/me) avant d'ouvrir le tableau de bord.
 * Un jeton refusé plus tard (expiré, compte désactivé) déconnecte l'utilisateur automatiquement.
 */

type AuthStatus = "checking" | "authenticated" | "anonymous";

type LoginResponse = { access_token: string; token_type: string; user: User };

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string, remember: boolean) => Promise<User>;
  /** Crée un compte en attente : il ne peut pas se connecter avant sa validation par un administrateur. */
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
  /** Remplace le compte affiché après une modification du profil. */
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const { setLanguage } = useLanguage();
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStore.get() ? "checking" : "anonymous"));

  const signOut = useCallback(() => {
    tokenStore.clear();
    clearApiCache();
    setUser(null);
    setStatus("anonymous");
  }, []);

  // Jeton refusé par l'API pendant la session.
  useEffect(() => {
    onUnauthorized(signOut);
    return () => onUnauthorized(null);
  }, [signOut]);

  // Vérification du jeton enregistré.
  useEffect(() => {
    if (status !== "checking") return;
    const controller = new AbortController();
    api
      .get<User>("/auth/me", { signal: controller.signal })
      .then((me) => {
        setUser(me);
        setStatus("authenticated");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // Serveur injoignable : on garde le jeton pour réessayer plus tard, sans ouvrir l'accès.
        if (!isApiError(error, 0)) tokenStore.clear();
        setStatus("anonymous");
      });
    return () => controller.abort();
  }, [status]);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const response = await api.post<LoginResponse>("/auth/login", { email: email.trim(), password });
    tokenStore.set(response.access_token, remember);
    clearApiCache();
    setUser(response.user);
    setStatus("authenticated");
    // La langue choisie dans Paramètres suit le membre d'un appareil à l'autre.
    if (response.user.preferences?.language) setLanguage(response.user.preferences.language);
    return response.user;
  }, [setLanguage]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    await api.post("/auth/register", { full_name: fullName.trim(), email: email.trim(), password });
  }, []);

  const hasRole = useCallback((...roles: UserRole[]) => user !== null && roles.includes(user.role), [user]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout: signOut, hasRole, setUser }),
    [status, user, login, register, signOut, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  return context;
}
