import React, { useState } from "react";
import { Button } from "./button";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { Calendar } from "./calendar";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CalendarIcon,
} from "@radix-ui/react-icons";
import { SimpleDateInput } from "./simple-date-input";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface DatePickerSimpleProps {
  value?: Date;
  onChange: (date: Date) => void;
  locale?: string;
  align?: "start" | "center" | "end";
  validate?: (date: Date) => boolean;
}

export const DatePickerSimple: React.FC<DatePickerSimpleProps> = ({
  value,
  onChange,
  align = "center",
  // locale = "en-US",
  validate,
}) => {
  console.log("value in date picker simple", value);
  const [isOpen, setIsOpen] = useState(false);

  const handleDateChange = (newDate: Date) => {
    onChange(newDate);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          size={"lg"}
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal px-3",
            !value && "text-muted-foreground"
          )}
        >
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {value ? format(value, "PPP") : <span>Pick a date</span>}
            </div>
            <div className="pl-1 opacity-60 -mr-2 scale-125">
              {isOpen ? (
                <ChevronUpIcon width={24} />
              ) : (
                <ChevronDownIcon width={24} />
              )}
            </div>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-2">
        <div className="flex flex-col gap-2">
          <div className="flex justify-center">
            <SimpleDateInput
              value={value}
              onChange={handleDateChange}
              validate={(date) => date <= new Date()}
            />
          </div>
          <Calendar
            defaultMonth={value ? new Date(value) : undefined}
            mode="single"
            selected={value ? new Date(value) : undefined}
            onSelect={(date) => date && handleDateChange(date)}
            disabled={validate ? (date: Date) => validate(date) : undefined}
            initialFocus
          />
        </div>
      </PopoverContent>
    </Popover>
  );
};

DatePickerSimple.displayName = "DatePickerSimple";
