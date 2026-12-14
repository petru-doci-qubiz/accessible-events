import { createContext } from "react";

/**
 * "polite" waits until the screen reader finishes what it is saying;
 * "assertive" interrupts. Use assertive only for errors.
 */
export type Politeness = "polite" | "assertive";

export interface AnnouncerContextValue {
  /** Reads `message` out to screen reader users without moving focus. */
  announce: (message: string, politeness?: Politeness) => void;
}

export const AnnouncerContext = createContext<
  AnnouncerContextValue | undefined
>(undefined);
