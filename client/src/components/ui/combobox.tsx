import * as React from "react";
import { CheckIcon, Loader2 } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { CaretSortIcon, Cross1Icon, TrashIcon } from "@radix-ui/react-icons";

export type Option = { id: string; name: string; [key: string]: string };

type ComboboxProps = {
  options: Option[];
  emptyMessage?: string;
  value?: Option;
  onSelect?: (value?: Option) => void;
  onCreate?: (value: string) => void;
  onRemove?: () => void;
  onValueChange?: (value: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  classNameList?: string;
  autoFocus?: boolean;
  showIcon?: boolean;
  CreateComponent?: React.ReactElement<{ value: string }>;
};

export const Combobox = ({
  options,
  placeholder,
  value,
  onSelect,
  onRemove,
  onCreate,
  disabled,
  className,
  classNameList,
  isLoading = false,
  autoFocus,
  onValueChange,  
  emptyMessage,
}: ComboboxProps) => {
  const [isOpen, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Option | undefined>(value);
  const [inputValue, setInputValue] = React.useState<string>("");
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const comboboxRef = React.useRef<HTMLDivElement>(null);
  
  // Ref for the CommandInput
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Handle input value changes
  const handleOnValueChange = (value: string) => {
    setInputValue(value);
    onValueChange?.(value);
    if (value) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  // Handle removal confirmation
  const handleOnRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDelete(true);
  };

  const confirmRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDelete(false);
    setSelected(undefined);
    setInputValue("");
    onRemove?.();
  };

  const cancelRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDelete(false);
  };

  // Handle option selection
  const handleSelectOption = (selectedOption: Option) => {
    setInputValue("");
    setSelected(selectedOption);
    onSelect?.(selectedOption);
    setOpen(false);
  };

  // Handle creation of a new option
  const handleCreateOption = (value: string) => {
    onCreate?.(value);
    setInputValue("");
    // Keep the dropdown open after creating a new option
    setOpen(true);
  };

  // Close dropdown when clicking outside
  const handleClickOutside = (event: MouseEvent) => {
    if (
      comboboxRef.current &&
      !comboboxRef.current.contains(event.target as Node)
    ) {
      setOpen(false);
    }
  };

  React.useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  React.useEffect(() => {
    setSelected(value);
  }, [value]);

  // Focus the input when the dropdown is opened
  React.useEffect(() => {
    if (isOpen && autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, autoFocus]);

  // Filter options based on inputValue
  const filteredOptions = options.filter((option) =>
    option.name.toLowerCase().includes(inputValue.toLowerCase())
  );

  // Determine if a create option should be shown
  const showCreateOption =
    onCreate &&
    inputValue &&
    !options.some(
      (o) => o.name.toLowerCase() === inputValue.toLowerCase()
    );

  return (
    <div className="relative w-full" ref={comboboxRef}>
      {/* Trigger Button */}
      <div
        className={cn(
          "flex items-center justify-between border border-input rounded-md p-2 cursor-pointer focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          className,
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev);
          }
        }}
      >
        <div className="flex-1">
          {confirmDelete
            ? `Delete "${selected?.name}"?`
            : selected
            ? selected.name
            : placeholder}
        </div>
        {!confirmDelete && (
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        )}
      </div>

      {/* Dropdown List */}
      {isOpen && (
        <div
          className={cn(
            "absolute bottom-full mb-1 w-full bg-white border border-input rounded-md shadow-lg z-10",
            classNameList
          )}
        >
          <Command>
            {/* List of Options */}
            <CommandList className="max-h-[50vh] overflow-y-auto">
              {/* Loading or Empty State */}
              <CommandEmpty>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  emptyMessage || "None"
                )}
              </CommandEmpty>

              {/* Options Group */}
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.id}
                    value={option.name}
                    onSelect={() => handleSelectOption(option)}
                    className="flex items-center justify-between cursor-pointer p-2 hover:bg-muted"
                  >
                    {option.name}
                    {selected?.id === option.id && (
                      <CheckIcon className="ml-auto h-4 w-4 opacity-100" />
                    )}
                  </CommandItem>
                ))}

                {/* Create New Option */}
                {showCreateOption && (
                  <CommandItem
                    value={inputValue}
                    onSelect={() => handleCreateOption(inputValue)}
                    className="flex items-center justify-between cursor-pointer p-2 hover:bg-muted"
                  >
                    {`Create "${inputValue}"`}
                  </CommandItem>
                )}
              </CommandGroup>
            </CommandList>

            {/* Search Input */}
            <CommandInput
              ref={inputRef}
              placeholder="Type to search or create category..."
              value={inputValue}
              onValueChange={handleOnValueChange}
              autoFocus={autoFocus}
              className="w-full p-2 border-t border-input"
            />
          </Command>
        </div>
      )}

      {/* Remove Button */}
      {!isLoading &&
        selected &&
        selected.name !== "Uncategorised" &&
        onRemove && (
          <div className="absolute right-10 top-1/2 transform -translate-y-1/2 flex items-center">
            {confirmDelete ? (
              <>
                <CheckIcon
                  onClick={confirmRemove}
                  className="mr-2 bg-destructive border-none cursor-pointer rounded-full p-1 text-destructive-foreground shadow-sm hover:bg-destructive/70"
                />
                <div className="cursor-pointer rounded-full p-1 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground">
                  <Cross1Icon onClick={cancelRemove} />
                </div>
              </>
            ) : (
              <div className="cursor-pointer rounded-full p-1 bg-background shadow-sm hover:bg-accent hover:text-accent-foreground">
                <TrashIcon
                  className="w-[20px] h-[20px] cursor-pointer text-destructive font-bold"
                  onClick={handleOnRemove}
                />
              </div>
            )}
          </div>
        )}
    </div>
  );
};
