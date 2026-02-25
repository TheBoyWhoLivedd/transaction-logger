import { Outlet, useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";
import { ThemeProvider, useResolvedTheme } from "../theme-provider";
import { Toaster } from "../ui/sonner";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

const Layout = () => {
  const navigate = useNavigate();
  const theme = useResolvedTheme();

  return (
    <ClerkProvider
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      publishableKey={PUBLISHABLE_KEY}
    >
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <main>
          <Outlet />
        </main>
        <Toaster richColors theme={theme} toastOptions={{}} />
      </ThemeProvider>
    </ClerkProvider>
  );
};

export default Layout;
