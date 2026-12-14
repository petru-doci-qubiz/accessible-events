import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";
import { SessionTimeoutManager } from "@/features/session/SessionTimeoutManager";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* First Tab stop on every page: lets keyboard users jump past the header. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-700 focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus:outline-none"
      >
        <Outlet />
      </main>
      <Footer />
      <ChatbotWidget />
      <SessionTimeoutManager />
    </div>
  );
}
