import { format, subDays } from "date-fns";
import { type DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useSearchParams, useLocation } from "react-router-dom";

export const DateFilter = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const accountId = searchParams.get("accountId");
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const defaultTo = new Date();
  const defaultFrom = subDays(defaultTo, 30);

  const paramState = {
    from: from ? new Date(from) : defaultFrom,
    to: to ? new Date(to) : defaultTo,
  };

  const handleUpdate = ({ range }: { range: DateRange; rangeCompare?: DateRange }) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("from", format(range.from || defaultFrom, "yyyy-MM-dd"));
    newParams.set("to", format(range.to || defaultTo, "yyyy-MM-dd"));
    if (accountId) newParams.set("accountId", accountId);
    setSearchParams(newParams);
  };

  if (location.pathname !== "/dash") {
    return null;
  }

  return (
    <DateRangePicker
      initialDateFrom={paramState.from}
      initialDateTo={paramState.to}
      onUpdate={handleUpdate}
      align="start"
      locale="en-US"
      showCompare={false}
    />
  );
};