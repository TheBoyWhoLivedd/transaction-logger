import { SignedIn, UserButton, ClerkLoading } from "@clerk/clerk-react";
import { Loader2, Moon, Sun } from "lucide-react";
import { HeaderLogo } from "./header-logo";
import { Navigation } from "./navigation";
import { WelcomeMsg } from "./welcome-msg";
import { DateFilter } from "../ui/date-filter";
import { Button } from "../ui/button";
import { useTheme } from "../theme-provider";

const Header = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className={`bg-gradient-to-b ${
      theme === 'dark'
        ? 'from-gray-950 via-slate-950 to-emerald-950'
        : 'from-slate-900 via-slate-800 to-emerald-950'
    } px-4 py-8 lg:px-14 lg:pb-32`}>
      <div className="mx-auto max-w-screen-2xl">
        <div className="mb-14 flex items-center justify-between">
          <div className="flex items-center lg:gap-x-16">
            <HeaderLogo />
            <Navigation />
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <ClerkLoading>
              <Loader2 className="size-8 animate-spin text-slate-400" />
            </ClerkLoading>
          </div>
        </div>
        <WelcomeMsg />
        <DateFilter />
      </div>
    </header>
  );
};

export default Header;
