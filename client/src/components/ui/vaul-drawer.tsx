import { Drawer } from "vaul";
import React from "react";

interface VaulDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  direction?: "left" | "right" | "top" | "bottom";
  children: React.ReactNode;
  triggerContent?: React.ReactNode;
}

export const VaulDrawer: React.FC<VaulDrawerProps> = ({
  open,
  onOpenChange,
  direction = "right",
  children,
  triggerContent = "Open Drawer",
}) => {
  return (
    <Drawer.Root direction={direction} open={open} onOpenChange={onOpenChange}>
      <Drawer.Trigger className="relative flex h-10 flex-shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-4 text-sm font-medium shadow-sm transition-all hover:bg-[#FAFAFA] dark:bg-[#161615] dark:hover:bg-[#1A1A19] dark:text-white">
        {triggerContent}
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="bg-gray-100 flex flex-col rounded-t-[10px] mt-24 h-fit fixed bottom-0 left-0 right-0 outline-none">
          <div className="p-4 bg-white rounded-t-[10px] flex-1">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 mb-8" />
            <div className="max-w-md mx-auto">{children}</div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
