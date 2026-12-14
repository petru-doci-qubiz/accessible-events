import { useId, useRef } from "react";
import { Dropdown } from "@/components/ui/Dropdown";

interface EventFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  /** Resets both filters (the page announces it once, for both). */
  onClear: () => void;
  locations: string[];
}

export function EventFilters({
  search,
  onSearchChange,
  location,
  onLocationChange,
  onClear,
  locations,
}: EventFiltersProps) {
  const locationOptions = locations.map((value) => ({ label: value, value }));
  const searchId = useId();
  const locationLabelId = useId();
  const searchRef = useRef<HTMLInputElement>(null);

  const clearFilters = () => {
    onClear();
    // The clear button disappears once filters are empty, so move focus
    // somewhere sensible instead of letting it drop to <body>.
    searchRef.current?.focus();
  };

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="flex flex-col gap-1">
        <label
          htmlFor={searchId}
          className="text-xs font-medium text-slate-600"
        >
          Search
        </label>
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search events"
          className="w-64 rounded-md border border-slate-500 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <span
          id={locationLabelId}
          className="text-xs font-medium text-slate-600"
        >
          Location
        </span>
        <Dropdown
          options={locationOptions}
          value={location}
          onChange={onLocationChange}
          placeholder="All locations"
          labelId={locationLabelId}
        />
      </div>

      {(search || location) && (
        <button
          type="button"
          onClick={clearFilters}
          aria-label="Clear filters"
          className="mb-2 rounded text-sm text-slate-600 hover:text-slate-700"
        >
          <span aria-hidden="true">✕</span>
        </button>
      )}
    </div>
  );
}
