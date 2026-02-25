import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";

type Props = {
  href: string;
  label: string;
  isActive?: boolean;
};

export const NavButton = ({ href, label, isActive }: Props) => {
  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className={cn(
        "w-full lg:w-auto justify-between font-normal hover:bg-white/20 hover:text-white border-none focus-visible:ring-offset-0 focus-visible:ring-transparent outline-none text-white focus:bg-white/30 transition !text-14",

        isActive ? "bg-white/10 text-white" : "bg-transparent"
      )}
    >
      <Link  to={href}>{label}</Link>
    </Button>
  );
};
