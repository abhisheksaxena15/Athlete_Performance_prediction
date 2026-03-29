import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Header } from "@/components/layout/Header";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import DataUpload from "./pages/DataUpload";
import DataManual from "./pages/DataManual";
import Profile from "./pages/Profile";
import PerformanceAnalysis from "./pages/PerformanceAnalysis";
import SleepAnalysis from "./pages/SleepAnalysis";
import InjuryRisk from "./pages/InjuryRisk";
import TrainingPlan from "./pages/TrainingPlan";
import DietPlan from "./pages/DietPlan";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

const queryClient = new QueryClient();

// Layout wrapper for authenticated pages
const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen w-full">
    <Sidebar />
    <div className="flex-1 flex flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
        {children}
      </main>
      <MobileNav />
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Index />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/onboarding" element={<Onboarding />} />
          
          {/* Protected routes with layout */}
          <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
          <Route path="/data/upload" element={<AppLayout><DataUpload /></AppLayout>} />
          <Route path="/data/manual" element={<AppLayout><DataManual /></AppLayout>} />
          <Route path="/analytics/performance" element={<AppLayout><PerformanceAnalysis /></AppLayout>} />
          <Route path="/analytics/sleep" element={<AppLayout><SleepAnalysis /></AppLayout>} />
          <Route path="/analytics/injury-risk" element={<AppLayout><InjuryRisk /></AppLayout>} />
          <Route path="/plans/training" element={<AppLayout><TrainingPlan /></AppLayout>} />
          <Route path="/plans/diet" element={<AppLayout><DietPlan /></AppLayout>} />
          <Route path="/notifications" element={<AppLayout><Notifications /></AppLayout>} />
          <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />
          <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />

          
          {/* Catch all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
