import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Quizzes from "./pages/Quizzes";
import QuizTake from "./pages/QuizTake";
import QuizCreate from "./pages/QuizCreate";
import QuizEdit from "./pages/QuizEdit";
import Messages from "./pages/Messages";
import Conversation from "./pages/Conversation";
import Activity from "./pages/Activity";
import Forums from "./pages/Forums";
import ForumThread from "./pages/ForumThread";
import ProgressDashboard from "./pages/ProgressDashboard";
import Cases from "./pages/Cases";
import CaseDetail from "./pages/CaseDetail";
import CaseCreate from "./pages/CaseCreate";
import Notifications from "./pages/Notifications";
import Library from "./pages/Library";
import Profile from "./pages/Profile";
import AdminUsers from "./pages/AdminUsers";
import AdminBackup from "./pages/AdminBackup";
import AdminSettings from "./pages/AdminSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/quizzes/create" element={<QuizCreate />} />
            <Route path="/quizzes/new" element={<Navigate to="/quizzes/create" replace />} />
            <Route path="/quizzes/:id" element={<QuizTake />} />
            <Route path="/quizzes/:id/edit" element={<QuizEdit />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:userId" element={<Conversation />} />
            <Route path="/forums" element={<Forums />} />
            <Route path="/forums/new" element={<Forums />} />
            <Route path="/forums/:threadId" element={<ForumThread />} />
            <Route path="/progress" element={<ProgressDashboard />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/cases/new" element={<CaseCreate />} />
            <Route path="/cases/:id" element={<CaseDetail />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/library" element={<Library />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/backup" element={<AdminBackup />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
