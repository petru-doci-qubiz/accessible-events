import { useEffect, useMemo, useRef, useState } from "react";
import type { User, UserRole } from "@/types";
import { useUsers } from "@/hooks/useUsers";
import { useSortableData } from "@/hooks/useSortableData";
import { usePagination } from "@/hooks/usePagination";
import { useAnnounce } from "@/hooks/useAnnounce";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { UsersTable, type UserSortKey } from "@/features/admin/UsersTable";
import { EditUserModal } from "@/features/admin/EditUserModal";
import { ConfirmDeleteUsersModal } from "@/features/admin/ConfirmDeleteUsersModal";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { pluralize } from "@/lib/pluralize";

const PAGE_SIZE = 15;

const SORT_ACCESSORS: Record<UserSortKey, (user: User) => string> = {
  name: (user) => user.name.toLowerCase(),
  registeredAt: (user) => user.registeredAt,
};

/** "Jane", "Jane and John", "Jane, John and Ana". */
function joinNames(names: string[]): string {
  if (names.length <= 1) {
    return names.join("");
  }
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function AdminUsersPage() {
  const { users, updateUser, deleteUsers } = useUsers();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<User | null>(null);
  const announce = useAnnounce();
  useDocumentTitle("Users – Admin");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // The Delete button disappears once the selection is cleared; move focus to
  // the page heading afterwards so it isn't dropped to <body>.
  const [focusHeading, setFocusHeading] = useState(false);

  const { sorted, sort, toggleSort } = useSortableData<User, UserSortKey>(
    users,
    SORT_ACCESSORS,
    {
      key: "name",
      direction: "asc",
    },
  );
  const { page, pageCount, pageItems, goToPage } = usePagination(
    sorted,
    PAGE_SIZE,
  );

  const pageStartIndex = (page - 1) * PAGE_SIZE;

  useEffect(() => {
    if (focusHeading) {
      headingRef.current?.focus();
      setFocusHeading(false);
    }
  }, [focusHeading]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
    announce(
      next.size === 0
        ? "No users selected."
        : `${pluralize(next.size, "user")} selected.`,
    );
  };

  const pageIds = pageItems.map((user) => user.id);
  const selectedOnPage = pageIds.filter((id) => selectedIds.has(id)).length;

  const toggleSelectAllOnPage = () => {
    const next = new Set(selectedIds);
    const selectAll = selectedOnPage < pageIds.length;
    for (const id of pageIds) {
      if (selectAll) {
        next.add(id);
      } else {
        next.delete(id);
      }
    }
    setSelectedIds(next);
    const pageSummary = selectAll
      ? `All ${pluralize(pageIds.length, "user")} on this page selected.`
      : "All users on this page deselected.";
    announce(
      `${pageSummary} ${
        next.size === 0
          ? "No users selected."
          : `${pluralize(next.size, "user")} selected in total.`
      }`,
    );
  };

  const selectedNames = users
    .filter((user) => selectedIds.has(user.id))
    .map((user) => user.name);

  const handleDelete = () => {
    const names = selectedNames;
    const remaining = users.length - names.length;

    setConfirmingDelete(false);
    deleteUsers([...selectedIds]);
    setSelectedIds(new Set());
    setFocusHeading(true);
    announce(
      `Deleted ${pluralize(names.length, "account")}: ${joinNames(names)}. ${pluralize(
        remaining,
        "user",
      )} remaining.`,
    );
  };

  const handleSave = (
    id: string,
    changes: { name: string; role: UserRole },
  ) => {
    updateUser(id, changes);
    announce(`Changes saved for ${changes.name}. Role: ${changes.role}.`);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) {
      return;
    }
    goToPage(nextPage);
    const start = (nextPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(nextPage * PAGE_SIZE, sorted.length);
    announce(
      `Page ${nextPage} of ${pageCount}. Showing users ${start} to ${end} of ${sorted.length}.`,
    );
  };

  const selectionCount = selectedIds.size;
  const rangeLabel = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, sorted.length);
    return `${start}–${end} of ${sorted.length}`;
  }, [page, sorted.length]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-semibold text-slate-800 focus:outline-none"
          >
            Admin — users
          </h1>
          <div className="text-sm text-slate-600">{rangeLabel} users</div>
        </div>
        {selectionCount > 0 && (
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            Delete account{selectionCount > 1 ? "s" : ""} ({selectionCount})
          </Button>
        )}
      </div>

      {/* Scrolls rather than clips: enlarged text or a narrow screen must not
          hide rows or columns (WCAG 1.4.4, 1.4.10). `relative` keeps the
          table's absolutely positioned sr-only text inside the scroll area,
          so it can't widen the page. */}
      <div className="relative overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <UsersTable
          users={pageItems}
          startIndex={pageStartIndex}
          total={sorted.length}
          selectedIds={selectedIds}
          sort={sort}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAllOnPage}
          onToggleSort={toggleSort}
          onEdit={setEditing}
        />
        <Pagination
          page={page}
          pageCount={pageCount}
          onPageChange={handlePageChange}
        />
      </div>

      <ConfirmDeleteUsersModal
        open={confirmingDelete}
        names={selectedNames}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={handleDelete}
      />

      <EditUserModal
        user={editing}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
    </div>
  );
}
