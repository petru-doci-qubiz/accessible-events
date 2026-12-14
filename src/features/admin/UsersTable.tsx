import { useEffect, useId, useRef, useState } from "react";
import type { User } from "@/types";
import type { SortState } from "@/hooks/useSortableData";
import { formatDate } from "@/lib/format";
import { PencilIcon, SortArrowIcon } from "@/components/ui/icons";

export type UserSortKey = "name" | "registeredAt";

interface UsersTableProps {
  users: User[];
  /** 0-based index of the first row in the full (unpaginated) list. */
  startIndex: number;
  /** Total number of users across all pages. */
  total: number;
  selectedIds: Set<string>;
  sort: SortState<UserSortKey> | null;
  onToggleSelect: (id: string) => void;
  /** Selects every user on the current page, or clears them if all are selected. */
  onToggleSelectAll: () => void;
  onToggleSort: (key: UserSortKey) => void;
  onEdit: (user: User) => void;
}

/** Arrow after the sorted column's name; aria-sort on the <th> conveys it. */
function SortIndicator({
  sort,
  sortKey,
}: {
  sort: SortState<UserSortKey> | null;
  sortKey: UserSortKey;
}) {
  if (sort?.key !== sortKey) {
    return null;
  }
  return <SortArrowIcon direction={sort.direction} className="h-3 w-3" />;
}

function ariaSort(
  sort: SortState<UserSortKey> | null,
  key: UserSortKey,
): "ascending" | "descending" | undefined {
  if (sort?.key !== key) {
    return undefined;
  }
  return sort.direction === "asc" ? "ascending" : "descending";
}

const SORT_BUTTON_CLASSES =
  "inline-flex items-center gap-1 rounded font-medium hover:text-slate-700";
/**
 * Screen-reader-only text appended to each row value, so a screen reader
 * user hears what the value means, e.g. "Organizer, the user's role…".
 */
const CELL_INFO = {
  name: "the user's full name",
  email: "the user's email address",
  role: "the user's role, which you can change with the Edit button",
  registered: "the date the user registered",
} as const;

/** Read when a row's checkbox or Edit button gets focus (aria-describedby). */
const SELECT_DESCRIPTION =
  "Selected users can be deleted with the Delete account button.";
const EDIT_DESCRIPTION = "Opens a dialog to edit this user's name and role.";
/** Read when the Email or Role column header gets focus. */
const NOT_SORTABLE_DESCRIPTION = "This column cannot be sorted.";
/** Classes for the plain-text row cells (Email, Role, Registered). */
const CELL_CLASSES = "px-3 py-2 text-slate-600";

/**
 * Info button for the Actions column header. The explanation is shown as a
 * tooltip on hover, focus or click, and is also wired to the button with
 * aria-describedby so screen readers read it without opening anything.
 * Escape hides the tooltip (WCAG 1.4.13).
 *
 * The button's own name is a short "Info", because it becomes part of the
 * column header that screen readers repeat for every cell in the column.
 */
function ActionsColumnInfo() {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label="Info"
        aria-describedby={tooltipId}
        onClick={() => setOpen((value) => !value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:text-brand-600"
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 20 20"
          className="h-4 w-4"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a1 1 0 0 0 0 2v3a1 1 0 0 0 1 1h1a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <span
        id={tooltipId}
        role="tooltip"
        hidden={!open}
        className="absolute right-0 top-full z-10 mt-1 w-64 rounded-md bg-slate-800 px-3 py-2 text-left text-xs font-normal leading-snug text-white shadow-lg"
      >
        Actions column: use the edit button in each row to edit that user&apos;s
        name and role.
      </span>
    </span>
  );
}

/** Header checkbox that selects or clears every user on the current page. */
function SelectAllCheckbox({
  users,
  selectedIds,
  onToggle,
}: {
  users: User[];
  selectedIds: Set<string>;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const selectedCount = users.filter((user) => selectedIds.has(user.id)).length;
  const allSelected = users.length > 0 && selectedCount === users.length;
  const someSelected = selectedCount > 0 && !allSelected;

  // Browsers expose an indeterminate checkbox as "mixed" / "partially checked".
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  // Visible "All" label, so sighted and speech-input users can see (and say)
  // what the checkbox does; the hidden words complete the accessible name.
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-medium">
      <input
        ref={ref}
        type="checkbox"
        checked={allSelected}
        disabled={users.length === 0}
        onChange={onToggle}
      />
      <span className="sr-only">Select</span>
      <span>All</span>
      <span className="sr-only">{users.length} users on this page</span>
    </label>
  );
}

export function UsersTable({
  users,
  startIndex,
  total,
  selectedIds,
  sort,
  onToggleSelect,
  onToggleSelectAll,
  onToggleSort,
  onEdit,
}: UsersTableProps) {
  const tableId = useId();
  const selectWordId = useId();
  const selectDescriptionId = useId();
  const editDescriptionId = useId();
  const notSortableDescriptionId = useId();

  return (
    <>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">
          Users, {total} in total. Press Tab to move through every column of
          each row, and Shift+Tab to go back.
        </caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-600">
            <th scope="col" className="w-16 px-3 py-2">
              <SelectAllCheckbox
                users={users}
                selectedIds={selectedIds}
                onToggle={onToggleSelectAll}
              />
            </th>
            <th
              scope="col"
              className="px-3 py-2"
              aria-sort={ariaSort(sort, "name")}
            >
              <button
                type="button"
                onClick={() => onToggleSort("name")}
                className={SORT_BUTTON_CLASSES}
              >
                Name
                <SortIndicator sort={sort} sortKey="name" />
              </button>
            </th>
            <th
              scope="col"
              tabIndex={0}
              aria-describedby={notSortableDescriptionId}
              className="px-3 py-2 font-medium"
            >
              Email
            </th>
            <th
              scope="col"
              tabIndex={0}
              aria-describedby={notSortableDescriptionId}
              className="px-3 py-2 font-medium"
            >
              Role
            </th>
            <th
              scope="col"
              className="px-3 py-2"
              aria-sort={ariaSort(sort, "registeredAt")}
            >
              <button
                type="button"
                onClick={() => onToggleSort("registeredAt")}
                className={SORT_BUTTON_CLASSES}
              >
                Registered
                <SortIndicator sort={sort} sortKey="registeredAt" />
              </button>
            </th>
            <th scope="col" className="w-12 px-3 py-2">
              <span className="sr-only">Actions</span>
              <ActionsColumnInfo />
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, offset) => {
            const positionText = `user ${startIndex + offset + 1} of ${total}`;
            const nameId = `${tableId}-${user.id}-name`;
            const positionId = `${tableId}-${user.id}-position`;
            return (
              <tr
                key={user.id}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                <td className="px-3 py-2">
                  {/* Named from the visible name in this row ("Select Jane
                      Doe, user 3 of 47"), not from a hidden aria-label. */}
                  <input
                    type="checkbox"
                    checked={selectedIds.has(user.id)}
                    onChange={() => onToggleSelect(user.id)}
                    aria-labelledby={`${selectWordId} ${nameId} ${positionId}`}
                    aria-describedby={selectDescriptionId}
                  />
                  <span id={positionId} hidden>
                    , {positionText}
                  </span>
                </td>
                <td
                  tabIndex={0}
                  className="px-3 py-2 font-medium text-slate-800"
                >
                  <span id={nameId}>{user.name}</span>
                  <span className="sr-only">, {CELL_INFO.name}</span>
                </td>
                <td tabIndex={0} className={CELL_CLASSES}>
                  {user.email}
                  <span className="sr-only">, {CELL_INFO.email}</span>
                </td>
                <td tabIndex={0} className={CELL_CLASSES}>
                  {user.role}
                  <span className="sr-only">, {CELL_INFO.role}</span>
                </td>
                <td tabIndex={0} className={CELL_CLASSES}>
                  {formatDate(user.registeredAt)}
                  <span className="sr-only">, {CELL_INFO.registered}</span>
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => onEdit(user)}
                    aria-label={`Edit ${user.name}, ${positionText}`}
                    aria-describedby={editDescriptionId}
                    className="flex items-center rounded px-1 py-1 text-slate-600 hover:text-brand-600"
                  >
                    <PencilIcon />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* Referenced by aria-describedby on headers and row controls. */}
      <div hidden>
        <span id={notSortableDescriptionId}>{NOT_SORTABLE_DESCRIPTION}</span>
        <span id={selectWordId}>Select</span>
        <span id={selectDescriptionId}>{SELECT_DESCRIPTION}</span>
        <span id={editDescriptionId}>{EDIT_DESCRIPTION}</span>
      </div>
    </>
  );
}
