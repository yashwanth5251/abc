import { Route, Routes } from "react-router-dom";

import { PackingAdvisorChatbot } from "@/components/chat/packing-advisor-chatbot";
import { AppNav } from "@/components/layout/app-nav";
import { ThemeProvider } from "@/components/theme-provider";
import { ContainerPackingPage } from "@/pages/container-packing";
import { HomePage } from "@/pages/home";
import { NotFoundPage } from "@/pages/not-found";

export function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen font-sans antialiased" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
        <AppNav />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/container-packing" element={<ContainerPackingPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <PackingAdvisorChatbot />
      </div>
    </ThemeProvider>
  );
}
