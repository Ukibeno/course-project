// File: src/App.tsx

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Suspense, lazy } from "react";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";

// Lazy load components for better performance
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Courses = lazy(() => import("./pages/Courses"));
const Schedule = lazy(() => import("./pages/Schedule"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard")); // Best practice to nest admin pages
const AdminStudents = lazy(() => import("./pages/admin/AdminStudents"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminPortal = lazy(() => import("./pages/admin/AdminPortal"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Loading component remains the same
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      <div className="space-y-2">
        <div className="h-4 bg-muted animate-pulse rounded w-24 mx-auto"></div>
        <div className="h-3 bg-muted animate-pulse rounded w-32 mx-auto"></div>
      </div>
    </div>
  </div>
);

/**
 * A component to protect routes specifically for STUDENTS.
 * It checks for authentication and the correct role.
 */
const StudentRoute = () => {
    const { user, isLoading } = useAuth();
    if (isLoading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/login" replace />;
    // If an admin tries to access a student page, redirect them to their own dashboard.
    return user.role === 'STUDENT' ? <Layout><Outlet /></Layout> : <Navigate to="/admin/dashboard" replace />;
};

/**
 * A component to protect routes specifically for ADMINS.
 * It checks for authentication and the correct role.
 */
const AdminRoute = () => {
    const { user, isLoading } = useAuth();
    if (isLoading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/login" replace />;
    // If a student tries to access an admin page, redirect them to their own dashboard.
    return user.role === 'ADMIN' ? <Layout><Outlet /></Layout> : <Navigate to="/dashboard" replace />;
};

const LoggedInRedirect = () => {
        const { user, isLoading } = useAuth();
    if (isLoading) return <LoadingSpinner />;
    if (!user) return <Outlet />;
        return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
    };

const AppRoutes = () => {

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route element={<LoggedInRedirect />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                </Route>
        
        {/* CORRECTED: Separate, role-based protected routes */}
        
        {/* Student Routes */}
        <Route element={<StudentRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/profile" element={<Profile />} />
         <Route path="/payment/success" element={<PaymentSuccessPage />} />

        </Route>
        
        {/* Admin Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/portal" element={<AdminPortal />} />
        </Route>
        
        {/* Fallback Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;