import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { RequireAuth } from "@/components/auth/RequireAuth";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Quizzes from "./pages/Quizzes";
import QuizTake from "./pages/QuizTake";
import QuizCreate from "./pages/QuizCreate";
import QuizEdit from "./pages/QuizEdit";
import Messages from "./pages/Messages";
import Conversation from "./pages/Conversation";
import Forums from "./pages/Forums";
import ForumThread from "./pages/ForumThread";
import ProgressDashboard from "./pages/ProgressDashboard";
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
            <Route
              path="/"
              element={
                <RequireAuth>
                  <Dashboard />
                </RequireAuth>
              }
            />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/quizzes"
              element={
                <RequireAuth>
                  <Quizzes />
                </RequireAuth>
              }
            />
            <Route
              path="/quizzes/create"
              element={
                <RequireAuth>
                  <QuizCreate />
                </RequireAuth>
              }
            />
            <Route
              path="/quizzes/:id"
              element={
                <RequireAuth>
                  <QuizTake />
                </RequireAuth>
              }
            />
            <Route
              path="/quizzes/:id/edit"
              element={
                <RequireAuth>
                  <QuizEdit />
                </RequireAuth>
              }
            />
            <Route
              path="/messages"
              element={
                <RequireAuth>
                  <Messages />
                </RequireAuth>
              }
            />
            <Route
              path="/messages/:userId"
              element={
                <RequireAuth>
                  <Conversation />
                </RequireAuth>
              }
            />
            <Route
              path="/forums"
              element={
                <RequireAuth>
                  <Forums />
                </RequireAuth>
              }
            />
            <Route
              path="/forums/:threadId"
              element={
                <RequireAuth>
                  <ForumThread />
                </RequireAuth>
              }
            />
            <Route
              path="/progress"
              element={
                <RequireAuth allowedRoles={["faculty", "training_officer"]}>
                  <ProgressDashboard />
                </RequireAuth>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
