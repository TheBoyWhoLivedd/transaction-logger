import { Menu } from "lucide-react";
import { useMedia } from "react-use";
import { useLocation, useNavigate } from "react-router-dom";
import { NavButton } from "./nav-button";
import { useState } from "react";

import { Drawer } from "vaul";
import { Button } from "../ui/button";

const routes = [
  {
    href: "/dash",
    label: "Overview",
  },
  {
    href: "/dash/transactions",
    label: "Transactions",
  },
  {
    href: "/dash/budgets",
    label: "Budgets",
  },
  {
    href: "/dash/categories",
    label: "Categories",
  },
  {
    href: "/dash/settings",
    label: "Settings",
  },
  {
    href: "/dash/contact",
    label: "Contact Us",
  },
];

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMedia("(max-width: 1024px)", false);

  const onClick = (href: string) => {
    navigate(href);
    setIsOpen(false);
  };
  if (isMobile) {
    return (
      <Drawer.Root direction="left" open={isOpen} onOpenChange={setIsOpen}>
        <Drawer.Trigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="font-normal bg-white/10 hover:bg-white/20 hover:text-white border-none focus-visible:ring-offset-0 focus-visible:ring-transparent outline-none text-white focus:bg-white/30 transition dark:bg-neutral-800/10 dark:hover:bg-neutral-800/20 dark:text-neutral-200 dark:focus:bg-neutral-800/30"
          >
            <Menu className="size-4" />
          </Button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay>
            <div className="fixed inset-0 bg-gray-900/40 dark:bg-black/40" />
          </Drawer.Overlay>
          <Drawer.Content asChild className="left-0 top-0 bottom-0 fixed z-10 flex outline-none">
          <div className="bg-zinc-50 dark:bg-neutral-900 rounded-[16px] w-[250px] grow mt-2 mr-2 mb-2 pt-5 px-2 flex flex-col">
            <nav className="flex flex-col gap-y-2 pt-6">
              {routes.map((route) => (
                <Button
                  variant={
                    route.href === location.pathname ? "secondary" : "ghost"
                  }
                  key={route.href}
                  onClick={() => onClick(route.href)}
                  className="w-full justify-start dark:text-neutral-200 dark:hover:bg-neutral-800/50"
                >
                  {route.label}
                </Button>
              ))}
            </nav>
          </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <nav className="hidden lg:flex items-center gap-x-2 overflow-x-auto">
      {routes.map((route) => (
        <NavButton
          key={route.href}
          href={route.href}
          label={route.label}
          isActive={location.pathname === route.href}
        />
      ))}
    </nav>
  );
};
