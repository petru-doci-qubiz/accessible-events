import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dropdown } from "./Dropdown";

const options = [
  { label: "Berlin", value: "berlin" },
  { label: "London", value: "london" },
];

describe("Dropdown", () => {
  it("opens on click and selects an option", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Dropdown
        options={options}
        value=""
        onChange={handleChange}
        placeholder="Pick"
      />,
    );

    expect(screen.queryByText("London")).not.toBeInTheDocument();

    await user.click(screen.getByText("Pick"));
    await user.click(screen.getByText("London"));

    expect(handleChange).toHaveBeenCalledWith("london");
  });

  it("can be reached with Tab and operated with the keyboard", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <Dropdown
        options={options}
        value=""
        onChange={handleChange}
        placeholder="Pick"
      />,
    );

    await user.tab();
    const trigger = screen.getByRole("button", { name: /pick/i });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toHaveFocus();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(handleChange).toHaveBeenCalledWith("london");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} value="" onChange={() => {}} placeholder="Pick" />,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /pick/i })).toHaveFocus();
  });

  it("shows the selected label", () => {
    render(<Dropdown options={options} value="berlin" onChange={() => {}} />);
    expect(screen.getByText("Berlin")).toBeInTheDocument();
  });
});
