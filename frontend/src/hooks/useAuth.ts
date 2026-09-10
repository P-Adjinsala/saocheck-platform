import { useState } from "react";
import type { User } from "../types";

/**
 * Placeholder auth hook. Wire this up to the FastAPI /auth endpoints
 * once the backend authentication routes are implemented.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading] = useState(false);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    setUser,
  };
}
