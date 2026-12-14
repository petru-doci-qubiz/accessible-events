import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SkipLink } from "./SkipLink";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";
import { SessionTimeoutManager } from "@/features/session/SessionTimeoutManager";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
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
