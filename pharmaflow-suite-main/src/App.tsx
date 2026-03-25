import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import TokenSystem from "@/pages/TokenSystem";
import PharmacySales from "@/pages/PharmacySales";
import WarehouseInventory from "@/pages/WarehouseInventory";
import Reports from "@/pages/Reports";
import Login from "@/pages/Login";
import NotFound from "./pages/NotFound.tsx";
import { useAuth } from "@/contexts/AuthContext";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
};

const AppLayoutRoutes = () => (
  <AppLayout>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/tokens" element={<TokenSystem />} />
      <Route path="/pharmacy" element={<PharmacySales />} />
      <Route path="/warehouse" element={<WarehouseInventory />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </AppLayout>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<ProtectedRoute><AppLayoutRoutes /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
