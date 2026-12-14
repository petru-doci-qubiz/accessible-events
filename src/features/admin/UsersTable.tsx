import type { User } from "@/types";
import type { SortState } from "@/hooks/useSortableData";
import { formatDate } from "@/lib/format";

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
  onToggleSort: (key: UserSortKey) => void;
  onEdit: (user: User) => void;
}

function sortIndicator(
  sort: SortState<UserSortKey> | null,
  key: UserSortKey,
): string {
  if (sort?.key !== key) {
    return "";
  }
  return sort.direction === "asc" ? " ▲" : " ▼";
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

const SORT_BUTTON_CLASSES = "rounded font-medium hover:text-slate-700";

export function UsersTable({
  users,
  startIndex,
  total,
  selectedIds,
  sort,
  onToggleSelect,
  onToggleSort,
  onEdit,
}: UsersTableProps) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-left text-slate-600">
          <th className="w-10 px-3 py-2">
            <span className="sr-only">Select</span>
          </th>
          <th className="px-3 py-2" aria-sort={ariaSort(sort, "name")}>
            <button
              type="button"
              onClick={() => onToggleSort("name")}
              className={SORT_BUTTON_CLASSES}
            >
              Name
              <span aria-hidden="true">{sortIndicator(sort, "name")}</span>
            </button>
          </th>
          <th className="px-3 py-2 font-medium">Email</th>
          <th className="px-3 py-2 font-medium">Role</th>
          <th className="px-3 py-2" aria-sort={ariaSort(sort, "registeredAt")}>
            <button
              type="button"
              onClick={() => onToggleSort("registeredAt")}
              className={SORT_BUTTON_CLASSES}
            >
              Registered
              <span aria-hidden="true">
                {sortIndicator(sort, "registeredAt")}
              </span>
            </button>
          </th>
          <th className="w-12 px-3 py-2">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {users.map((user, offset) => {
          const positionText = `user ${startIndex + offset + 1} of ${total}`;
          return (
            <tr
              key={user.id}
              className="border-b border-slate-100 hover:bg-slate-50"
            >
              <td className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={selectedIds.has(user.id)}
                  onChange={() => onToggleSelect(user.id)}
                  aria-label={`Select ${user.name}, ${positionText}`}
                />
              </td>
              <td className="px-3 py-2 font-medium text-slate-800">
                {user.name}
              </td>
              <td className="px-3 py-2 text-slate-600">{user.email}</td>
              <td className="px-3 py-2 text-slate-600">{user.role}</td>
              <td className="px-3 py-2 text-slate-600">
                {formatDate(user.registeredAt)}
              </td>
              <td className="px-3 py-2">
                <button
                  type="button"
                  onClick={() => onEdit(user)}
                  aria-label={`Edit ${user.name}, ${positionText}`}
                  className="rounded px-1 text-slate-600 hover:text-brand-600"
                >
                  <span aria-hidden="true">✎</span>
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
