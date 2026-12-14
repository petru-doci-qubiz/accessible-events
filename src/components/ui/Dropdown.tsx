import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { ChevronDownIcon } from "@/components/ui/icons";

export interface DropdownOption<T extends string> {
  label: string;
  value: T;
}

interface DropdownProps<T extends string> {
  options: DropdownOption<T>[];
  value: T | "";
  onChange: (value: T) => void;
  placeholder?: string;
  /** id of the visible label element, so the button is announced with it. */
  labelId?: string;
}

// How many options the open list shows before it scrolls. Each option is
// 2.25rem tall (py-2 + text-sm line height); +2px for the list's border.
const VISIBLE_OPTIONS = 4;
const LIST_MAX_HEIGHT = `calc(${VISIBLE_OPTIONS} * 2.25rem + 2px)`;

/**
 * Keyboard-operable select-only combobox (button + listbox).
 *
 * - Tab focuses the button; Enter / Space / ArrowDown / ArrowUp open the list.
 * - In the list: ArrowUp/Down, Home/End move, Enter/Space select, Escape closes.
 * - Shows at most VISIBLE_OPTIONS options and scrolls; the active option is
 *   kept in view while moving with the keyboard.
 */
export function Dropdown<T extends string>({
  options,
  value,
  onChange,
  placeholder = "Select…",
  labelId,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const baseId = useId();
  const buttonId = `${baseId}-button`;
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  useEffect(() => {
    if (!open) {
      return;
    }
    listRef.current?.focus();

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // aria-activedescendant doesn't scroll by itself, so bring the active
  // option into view inside the scrollable list (arrow keys, Home/End, and
  // the selected option when the list opens).
  useEffect(() => {
    if (!open || activeIndex < 0) {
      return;
    }
    document
      .getElementById(optionId(activeIndex))
      ?.scrollIntoView?.({ block: "nearest" });
    // optionId only depends on baseId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex]);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const openList = (index = selectedIndex >= 0 ? selectedIndex : 0) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const closeList = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleSelect = (next: T) => {
    onChange(next);
    closeList();
  };

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openList();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openList(selectedIndex >= 0 ? selectedIndex : options.length - 1);
    }
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (options[activeIndex]) {
          handleSelect(options[activeIndex].value);
        }
        break;
      case "Escape":
        // Don't let a surrounding modal close as well.
        event.preventDefault();
        event.stopPropagation();
        closeList();
        break;
    }
  };

  // Tabbing away from the open list closes it.
  const handleListBlur = (event: FocusEvent<HTMLUListElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !containerRef.current?.contains(next)) {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-56">
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-labelledby={labelId ? `${labelId} ${buttonId}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleButtonKeyDown}
        className="flex w-full items-center justify-between rounded-md border border-slate-500 bg-white px-3 py-2 text-left text-sm text-slate-700"
      >
        <span className={selected ? "" : "text-slate-600"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-slate-600" />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={
            activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          onKeyDown={handleListKeyDown}
          onBlur={handleListBlur}
          style={{ maxHeight: LIST_MAX_HEIGHT }}
          className="absolute z-20 mt-1 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg focus:outline-none"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={option.value === value}
              onClick={() => handleSelect(option.value)}
              onMouseEnter={() => setActiveIndex(index)}
              className={`cursor-pointer px-3 py-2 text-sm ${
                index === activeIndex
                  ? "bg-brand-100 text-brand-700 outline outline-2 -outline-offset-2 outline-brand-700"
                  : "text-slate-700"
              } ${option.value === value ? "font-semibold" : ""}`}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
