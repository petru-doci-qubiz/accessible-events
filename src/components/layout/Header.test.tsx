import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthContext, type AuthContextValue } from "@/context/auth-context";
import type { PublicUser } from "@/types";
import { Header } from "./Header";

const admin = { id: "1", name: "Ada Admin" } as unknown as PublicUser;

const auth: AuthContextValue = {
  currentUser: admin,
  isAuthenticated: true,
  isAdmin: true,
  login: () => ({ ok: true }),
  register: () => ({ ok: true }),
  logout: () => {},
};

function renderAt(path: string) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Header />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("Header active page", () => {
  it("marks the current page link with aria-current", () => {
    renderAt("/events");
    const nav = screen.getByRole("navigation", { name: "Main" });
    const events = screen.getByRole("link", { name: "Events" });

    expect(nav).toContainElement(events);
    expect(events).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("keeps Events marked on an event detail page", () => {
    renderAt("/events/42");
    expect(screen.getByRole("link", { name: "Events" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("highlights the Admin section and the current admin page", async () => {
    const user = userEvent.setup();
    renderAt("/admin/users");

    const adminButton = screen.getByRole("button", { name: /admin/i });
    expect(adminButton).toHaveAccessibleName("Admin (current section)");

    await user.click(adminButton);
    const menu = within(document.getElementById("admin-menu")!);
    expect(menu.getByRole("link", { name: "Users" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(menu.getByRole("link", { name: "Events" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});
