// Build-time prerender stub for @clerk/react.
// Aliased in place of the real Clerk SDK ONLY during the SSR/prerender build
// (gated by PRERENDER_SSR in vite.config.ts). Public pages are rendered as a
// signed-out visitor, which is exactly what a search crawler sees. The real
// Clerk SDK is used in the client bundle, which re-renders on load.
import type { ReactNode } from "react";

export const ClerkProvider = ({ children }: { children?: ReactNode }) => <>{children}</>;

export const useUser = () => ({ isSignedIn: false, isLoaded: true, user: null });

export const useAuth = () => ({
  isSignedIn: false,
  isLoaded: true,
  userId: null,
  getToken: async () => null,
});

export const useClerk = () => ({ addListener: () => () => {} });

export const UserButton = () => null;
export const SignIn = () => null;
export const SignUp = () => null;
export const SignedIn = () => null;
export const SignedOut = ({ children }: { children?: ReactNode }) => <>{children}</>;
export const Show = ({ children, when }: { children?: ReactNode; when?: string }) =>
  when === "signed-out" ? <>{children}</> : null;
