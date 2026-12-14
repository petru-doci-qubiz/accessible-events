import type { SVGProps } from "react";

/**
 * Decorative inline SVG icons. They replace Unicode symbol glyphs (◆ ▾ ✎ ▲)
 * whose rendering depends on the installed fonts and whose contrast
 * automated checkers cannot evaluate. They take `currentColor`, so they keep
 * the text colour of the control they sit in, and are always hidden from
 * assistive technology: the control around them carries the name.
 */
type IconProps = Omit<SVGProps<SVGSVGElement>, "children">;

function Svg({ className = "h-4 w-4", ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      {...rest}
    />
  );
}

export function DiamondIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 1.5 18.5 10 10 18.5 1.5 10Z" />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </Svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13.59 2.59a2 2 0 0 1 2.82 0l1 1a2 2 0 0 1 0 2.82l-9.5 9.5a1 1 0 0 1-.46.26l-4 1a1 1 0 0 1-1.21-1.21l1-4a1 1 0 0 1 .26-.46l9.5-9.5Z" />
    </Svg>
  );
}

export function SortArrowIcon({
  direction,
  ...props
}: IconProps & { direction: "asc" | "desc" }) {
  return (
    <Svg {...props}>
      <path d={direction === "asc" ? "M10 5l6 9H4Z" : "M10 15 4 6h12Z"} />
    </Svg>
  );
}
