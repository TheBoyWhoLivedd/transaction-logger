import * as React from "react";
import { X } from "lucide-react";
import { Command as CommandPrimitive } from "cmdk";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

export interface Option {
  value: string;
  label: string;
  disable?: boolean;
}

interface MultiSelectProps {
  options: Option[];
  value?: Option[];
  onChange?: (value: Option[]) => void;
  placeholder?: string;
  emptyIndicator?: React.ReactNode;
  className?: string;
  badgeClassName?: string;
  onCreate?: (value: string) => void;
}

export function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder,
  emptyIndicator,
  className,
  badgeClassName,
  onCreate,
}: MultiSelectProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Option[]>(value);
  const [inputValue, setInputValue] = React.useState("");

  React.useEffect(() => {
    setSelected(value);
  }, [value]);

  const handleUnselect = React.useCallback(
    (option: Option) => {
      const newSelected = selected.filter((s) => s.value !== option.value);
      setSelected(newSelected);
      onChange?.(newSelected);
    },
    [onChange, selected]
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const input = inputRef.current;
      if (input) {
        if (e.key === "Delete" || e.key === "Backspace") {
          if (input.value === "" && selected.length > 0) {
            const newSelected = [...selected];
            newSelected.pop();
            setSelected(newSelected);
            onChange?.(newSelected);
          }
        }
        if (e.key === "Escape") {
          input.blur();
        }
      }
    },
    [onChange, selected]
  );

  const sanitizedInputValue = inputValue.replace(/["\\]/g, "").toLowerCase();

  const selectables = options.filter(
    (option) =>
      !selected.some((s) => s.value === option.value) &&
      option.label.toLowerCase().includes(sanitizedInputValue)
  );

  const hasMatchingOption = options.some(
    (option) => option.label.toLowerCase() === sanitizedInputValue
  );

  return (
    <Command
      onKeyDown={handleKeyDown}
      className="overflow-visible bg-transparent"
    >
      <div
        className={cn(
          "group rounded-md border border-input px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          className
        )}
      >
        <div className="flex flex-wrap gap-1">
          {selected.map((option) => {
            return (
              <div
                key={option.value}
                className={cn(
                  "data-[disabled]:bg-muted-foreground data-[disabled]:text-muted data-[disabled]:hover:bg-muted-foreground data-[fixed]:bg-muted-foreground data-[fixed]:text-muted data-[fixed]:hover:bg-muted-foreground bg-blue-100 dark:bg-gray-800 rounded-full pl-2 pr-1 py-1 text-sm font-medium text-blue-800 dark:text-blue-200",
                  badgeClassName
                )}
              >
                {option.label}
                <button
                  className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 p-1 text-sm font-medium"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleUnselect(option);
                    }
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => handleUnselect(option)}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </button>
              </div>
            );
          })}
          <CommandPrimitive.Input
            ref={inputRef}
            value={inputValue}
            onValueChange={setInputValue}
            onBlur={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className="ml-2 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>
      <div className="relative mt-2">
        {open && (
          <CommandList className="absolute top-0 z-10 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in">
            {selectables.length > 0 ? (
              <CommandGroup>
                {selectables.map((option) => (
                  <CommandItem
                    key={option.value}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onSelect={() => {
                      setInputValue("");
                      const newSelected = [...selected, option];
                      setSelected(newSelected);
                      onChange?.(newSelected);
                    }}
                    className={"cursor-pointer"}
                  >
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : inputValue && !hasMatchingOption && onCreate ? (
              <CommandItem
                value={sanitizedInputValue} // Use sanitized value here
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onSelect={() => {
                  onCreate(inputValue);
                  setInputValue("");
                }}
                className={"cursor-pointer"}
              >
                {`Create "${inputValue}"`}
              </CommandItem>
            ) : (
              <CommandEmpty>{emptyIndicator}</CommandEmpty>
            )}
          </CommandList>
        )}
      </div>
    </Command>
  );
}
