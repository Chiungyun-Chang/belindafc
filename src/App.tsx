import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { isLanguage } from "@/i18n/locales";
import Index from "./pages/Index";
import WorkDetail from "./pages/WorkDetail";
import Exhibitions from "./pages/Exhibitions";
import ExhibitionDetail from "./pages/ExhibitionDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import { lazy, Suspense } from "react";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();
const Admin = lazy(() => import("./pages/Admin"));

// Guard component that checks if lang is valid before rendering LanguageProvider
const LanguageGuard = () => {
  const { lang } = useParams<{ lang: string }>();

  if (!isLanguage(lang)) {
    return <Navigate to="/en" replace />;
  }

  return (
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/work/:id" element={<WorkDetail />} />
        <Route path="/exhibitions" element={<Exhibitions />} />
        <Route path="/exhibitions/:id" element={<ExhibitionDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </LanguageProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Redirect root to English version */}
          <Route path="/" element={<Navigate to="/en" replace />} />

          {/* Admin route (wrapped in LanguageProvider for MainLayout components) */}
          <Route path="/dollars" element={<LanguageProvider><Suspense fallback={<progress />}><Admin /></Suspense></LanguageProvider>} />

          {/* Language-prefixed routes with guard */}
          <Route path="/:lang/*" element={<LanguageGuard />} />

          {/* Catch-all */}
          <Route path="*" element={<LanguageProvider><NotFound /></LanguageProvider>} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
