import { useContext } from "react";
import {
  AnnouncerContext,
  type AnnouncerContextValue,
} from "@/context/announcer-context";

/** Returns `announce(message, politeness?)` for screen reader announcements. */
export function useAnnounce(): AnnouncerContextValue["announce"] {
  const context = useContext(AnnouncerContext);
  if (!context) {
    throw new Error("useAnnounce must be used within an <AnnouncerProvider>.");
  }
  return context.announce;
}
