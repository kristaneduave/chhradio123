import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  useDashboardStats,
  useLatestCaseSubmissions,
  usePendingFeedback,
  useRecentQuizAttempts,
} from "@/hooks/useDashboardStats";
import { useQuizAttempts } from "@/hooks/useQuizzes";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { isSameDay, startOfDay, subDays } from "date-fns";
import {
  FileQuestion,
  MessageSquare,
  Plus,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

export default function Dashboard() {
  const { profile, role, canModerate } = useAuth();
  const { data: statsData } = useDashboardStats();
  const { data: recentQuizAttempts = [] } = useRecentQuizAttempts();
  const { data: latestCaseSubmissions = [] } = useLatestCaseSubmissions();
  const { data: pendingFeedback = [] } = usePendingFeedback();
  const { data: quizAttempts = [] } = useQuizAttempts();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getRoleLabel = () => {
    switch (role) {
      case "faculty":
        return "Faculty";
      case "training_officer":
        return "Training Officer";
      case "resident":
        return "Resident";
      default:
        return "User";
    }
  };

  const recommendedAction = useMemo(() => {
    const feedbackItem = pendingFeedback.find((item) => item.status === "rejected");
    if (feedbackItem) {
      return {
        title: "Feedback ready to review",
        description: `Updates requested on “${feedbackItem.title}”.`,
        href: `/cases/${feedbackItem.id}`,
        button: "Review feedback",
      };
    }

    if (latestCaseSubmissions[0]) {
      return {
        title: "Continue your latest case",
        description: `Pick up where you left off with “${latestCaseSubmissions[0].title}”.`,
        href: `/cases/${latestCaseSubmissions[0].id}`,
        button: "Continue case",
      };
    }

    if (recentQuizAttempts[0]) {
      return {
        title: "Keep your streak going",
        description: "Try another quiz to sharpen diagnostic skills.",
        href: "/quizzes",
        button: "Continue quizzes",
      };
    }

    return {
      title: "Recommended next quiz",
      description: "Start a new quiz to build momentum.",
      href: "/quizzes",
      button: "Start quiz",
    };
  }, [latestCaseSubmissions, pendingFeedback, recentQuizAttempts]);

  const quizTrend = useMemo(() => {
    const today = startOfDay(new Date());
    const currentWeekStart = subDays(today, 6);
    const previousWeekStart = subDays(today, 13);
    const previousWeekEnd = subDays(today, 7);

    const attemptsThisWeek = quizAttempts.filter(
      (attempt) => new Date(attempt.created_at) >= currentWeekStart
    ).length;
    const attemptsLastWeek = quizAttempts.filter((attempt) => {
      const createdAt = new Date(attempt.created_at);
      return createdAt >= previousWeekStart && createdAt <= previousWeekEnd;
    }).length;

    const trendDelta = attemptsThisWeek - attemptsLastWeek;
    const days = Array.from({ length: 7 }, (_, index) => subDays(today, 6 - index));
    const dailyCounts = days.map(
      (day) => quizAttempts.filter((attempt) => isSameDay(new Date(attempt.created_at), day)).length
    );
    const maxCount = Math.max(...dailyCounts, 1);

    return {
      attemptsThisWeek,
      attemptsLastWeek,
      trendDelta,
      dailyCounts,
      maxCount,
    };
  }, [quizAttempts]);

  // Quick actions based on role
  const quickActions = [
    {
      title: "Submit New Case",
      description: "Upload a radiology case for review",
      href: "/cases/new",
      icon: Plus,
      roles: ["faculty", "training_officer", "resident"],
    },
    {
      title: "Take a Quiz",
      description: "Test your diagnostic skills",
      href: "/quizzes",
      icon: FileQuestion,
      roles: ["faculty", "training_officer", "resident"],
    },
    ...(canModerate
      ? [
          {
            title: "Review Pending Cases",
            description: "Cases awaiting your approval",
            href: "/cases?status=pending_approval",
            icon: AlertCircle,
            roles: ["faculty", "training_officer"],
          },
          {
            title: "Create Quiz",
            description: "Create a new assessment",
            href: "/quizzes/create",
            icon: Plus,
            roles: ["faculty", "training_officer"],
          },
        ]
      : []),
  ];

  const statusBadgeClass = (status: string) => {
    if (status === "approved") return "status-approved";
    if (status === "rejected") return "status-rejected";
    if (status === "pending_approval") return "status-pending";
    return "status-draft";
  };

  return (
    <AppLayout
      title={`${getGreeting()}, ${profile?.display_name || "there"}!`}
      description={`Welcome to your ${getRoleLabel()} dashboard`}
    >
      <div className="space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          <Card className="h-full">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Recommended next step</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Keep moving with a personalized suggestion
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-medium">{recommendedAction.title}</p>
                <p className="text-xs text-muted-foreground">{recommendedAction.description}</p>
              </div>
              <Button asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
                <Link to={recommendedAction.href}>
                  {recommendedAction.button}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="rounded-lg border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">At a glance</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <FileQuestion className="h-4 w-4 text-emerald-500" />
                    <span>{statsData?.quizzesCompleted ?? 0} quizzes completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-purple-500" />
                    <span>{statsData?.unreadMessages ?? 0} unread messages</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Progress over time</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Quiz activity from the last 7 days
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-semibold">{quizTrend.attemptsThisWeek}</p>
                  <p className="text-xs text-muted-foreground">attempts this week</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {quizTrend.trendDelta >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-rose-500" />
                  )}
                  <span className="text-muted-foreground">
                    {Math.abs(quizTrend.trendDelta)} vs last week
                  </span>
                </div>
              </div>
              <div className="flex items-end gap-2 h-16">
                {quizTrend.dailyCounts.map((count, index) => (
                  <div key={`day-${index}`} className="flex-1 rounded-full bg-primary/15">
                    <div
                      className="w-full rounded-full bg-primary"
                      style={{
                        height: `${(count / quizTrend.maxCount) * 100}%`,
                        minHeight: count > 0 ? "20%" : "8%",
                      }}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {quizTrend.attemptsLastWeek} attempts logged last week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-2 sm:space-y-3">
            {quickActions
              .filter((action) => role && action.roles.includes(role))
              .map((action) => (
                <Link
                  key={action.title}
                  to={action.href}
                  className="flex items-center justify-between p-3 sm:p-3 rounded-lg border bg-card hover:bg-accent/50 active:bg-accent/70 transition-colors group touch-manipulation min-h-[56px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <action.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm">{action.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </Link>
              ))}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          <Card className="h-full">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Recent quiz attempts</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Latest scores from your quizzes
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
              {recentQuizAttempts.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 text-center">
                  No quiz attempts yet.
                  <Button variant="ghost" className="mt-3 w-full" asChild>
                    <Link to="/quizzes">Start a quiz</Link>
                  </Button>
                </div>
              ) : (
                recentQuizAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium">Quiz attempt</p>
                      <p className="text-xs text-muted-foreground">{attempt.time}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {attempt.score !== null && attempt.totalQuestions
                        ? `${attempt.score}/${attempt.totalQuestions}`
                        : "In progress"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Latest case submissions</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Recently uploaded cases
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
              {latestCaseSubmissions.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 text-center">
                  No case submissions yet.
                  <Button variant="ghost" className="mt-3 w-full" asChild>
                    <Link to="/cases/new">Submit a case</Link>
                  </Button>
                </div>
              ) : (
                latestCaseSubmissions.map((caseItem) => (
                  <Link
                    key={caseItem.id}
                    to={`/cases/${caseItem.id}`}
                    className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{caseItem.title}</p>
                      <p className="text-xs text-muted-foreground">{caseItem.time}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs shrink-0 ${statusBadgeClass(caseItem.status)}`}
                    >
                      {caseItem.status.replaceAll("_", " ")}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Pending feedback</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Cases awaiting review or updates
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
              {pendingFeedback.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 text-center">
                  All feedback is up to date.
                  <Button variant="ghost" className="mt-3 w-full" asChild>
                    <Link to="/cases">View cases</Link>
                  </Button>
                </div>
              ) : (
                pendingFeedback.map((caseItem) => (
                  <Link
                    key={caseItem.id}
                    to={`/cases/${caseItem.id}`}
                    className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{caseItem.title}</p>
                      <p className="text-xs text-muted-foreground">{caseItem.time}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs shrink-0 ${statusBadgeClass(caseItem.status)}`}
                    >
                      {caseItem.status.replaceAll("_", " ")}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Supervisor Section - Only for Faculty/TO */}
        {canModerate && (
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Pending Reviews</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Cases and content awaiting your approval
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                  <div>
                    <p className="font-medium text-sm sm:text-base">3 cases pending approval</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Review submitted cases from residents
                    </p>
                  </div>
                </div>
                <Button asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
                  <Link to="/cases?status=pending_approval">Review Cases</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
