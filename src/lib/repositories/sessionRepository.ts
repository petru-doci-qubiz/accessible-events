import type { PublicUser } from "@/types";
import {
  STORAGE_KEYS,
  readValue,
  removeValue,
  writeValue,
} from "@/lib/storage";

export function getSession(): PublicUser | null {
  return readValue<PublicUser | null>(STORAGE_KEYS.session, null);
}

// A new session is only ever written on login/register, so starting one also
// resets the chat teaser: it is shown once per login.
export function setSession(user: PublicUser): void {
  writeValue(STORAGE_KEYS.session, user);
  removeValue(STORAGE_KEYS.chatTeaserSeen);
}

export function clearSession(): void {
  removeValue(STORAGE_KEYS.session);
  removeValue(STORAGE_KEYS.chatTeaserSeen);
}

export function hasSeenChatTeaser(): boolean {
  return readValue<boolean>(STORAGE_KEYS.chatTeaserSeen, false);
}

export function markChatTeaserSeen(): void {
  try {
    writeValue(STORAGE_KEYS.chatTeaserSeen, true);
  } catch {
    // Storage full or blocked: the teaser may show again, which is harmless.
  }
}
