import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Users,
  Trophy,
  Target,
  TrendingUp,
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useCanViewProgress,
  useResidentStats,
  useQuizStats,
  useOverallStats,
  useAllQuizAttempts,
} from "@/hooks/useProgressTracking";
import { ProgressCharts } from "@/components/progress/ProgressCharts";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import {
  exportResidentStatsCSV,
  exportQuizStatsCSV,
  exportProgressReportPDF,
} from "@/lib/exportProgress";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

function ResidentsTable() {
  const { data: residentStats, isLoading } = useResidentStats();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!residentStats || residentStats.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No resident data available yet.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Resident</TableHead>
            <TableHead className="text-center">Quizzes Taken</TableHead>
            <TableHead className="text-center">Completed</TableHead>
            <TableHead className="text-center">Avg Score</TableHead>
            <TableHead className="text-right">Last Activity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {residentStats.map((resident) => (
            <TableRow key={resident.user_id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={resident.avatar_url || undefined} />
                    <AvatarFallback>
                      {resident.display_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{resident.display_name}</span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                {resident.total_attempts}
              </TableCell>
              <TableCell className="text-center">
                {resident.completed_quizzes}
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <span
                    className={
                      resident.average_score >= 80
                        ? "text-green-600 dark:text-green-400"
                        : resident.average_score >= 60
                        ? "text-yellow-600 dark:text-yellow-400"
                        : "text-red-600 dark:text-red-400"
                    }
                  >
                    {resident.average_score}%
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {resident.last_activity
                  ? formatDistanceToNow(new Date(resident.last_activity), {
                      addSuffix: true,
                    })
                  : "Never"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function QuizzesTable() {
  const { data: quizStats, isLoading } = useQuizStats();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!quizStats || quizStats.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No quiz data available yet.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Quiz</TableHead>
            <TableHead className="text-center">Attempts</TableHead>
            <TableHead className="w-[200px]">Completion Rate</TableHead>
            <TableHead className="text-center">Avg Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quizStats.map((quiz) => (
            <TableRow key={quiz.quiz_id}>
              <TableCell className="font-medium">{quiz.quiz_title}</TableCell>
              <TableCell className="text-center">{quiz.total_attempts}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Progress value={quiz.completion_rate} className="h-2" />
                  <span className="text-sm text-muted-foreground w-12">
                    {quiz.completion_rate}%
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <span
                  className={
                    quiz.average_score >= 80
                      ? "text-green-600 dark:text-green-400"
                      : quiz.average_score >= 60
                      ? "text-yellow-600 dark:text-yellow-400"
                      : "text-red-600 dark:text-red-400"
                  }
                >
                  {quiz.average_score}%
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function ProgressDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: canView, isLoading: permissionLoading } = useCanViewProgress();
  const { data: overallStats, isLoading: statsLoading } = useOverallStats();
  const { data: residentStats } = useResidentStats();
  const { data: quizStats } = useQuizStats();
  const { data: allAttempts, isLoading: attemptsLoading } = useAllQuizAttempts();
  const [activeTab, setActiveTab] = useState("charts");

  const handleExportCSV = () => {
    if (activeTab === "residents" && residentStats) {
      exportResidentStatsCSV(residentStats);
    } else if (activeTab === "quizzes" && quizStats) {
      exportQuizStatsCSV(quizStats);
    } else if (activeTab === "charts" && residentStats && quizStats && overallStats) {
      // For charts tab, export full PDF report
      exportProgressReportPDF(residentStats, quizStats, overallStats);
    }
  };

  const handleExportPDF = () => {
    if (residentStats && quizStats && overallStats) {
      exportProgressReportPDF(residentStats, quizStats, overallStats);
    }
  };

  // Redirect if not authenticated
  if (!authLoading && !user) {
    return <Navigate to="/auth" replace />;
  }

  // Show loading while checking permissions
  if (authLoading || permissionLoading) {
    return (
      <AppLayout>
        <div className="container max-w-6xl mx-auto py-6 px-4">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  // Redirect if not authorized
  if (!canView) {
    return <Navigate to="/" replace />;
  }

  const hasData = (residentStats?.length ?? 0) > 0 || (quizStats?.length ?? 0) > 0;

  return (
    <AppLayout>
      <div className="container max-w-6xl mx-auto py-6 px-4 pb-24 sm:pb-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">
              Progress Dashboard
            </h1>
          </div>

          {hasData && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleExportCSV}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Export Current Tab as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPDF}>
                  <FileText className="h-4 w-4 mr-2" />
                  Export Full Report as PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {statsLoading ? (
            [...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)
          ) : (
            <>
              <StatCard
                title="Total Residents"
                value={overallStats?.total_residents || 0}
                subtitle={`${overallStats?.active_residents || 0} active`}
                icon={Users}
              />
              <StatCard
                title="Quiz Attempts"
                value={overallStats?.total_quiz_attempts || 0}
                subtitle="Across all residents"
                icon={Target}
              />
              <StatCard
                title="Completion Rate"
                value={`${overallStats?.average_completion_rate || 0}%`}
                subtitle="Average across attempts"
                icon={TrendingUp}
              />
              <StatCard
                title="Average Score"
                value={`${overallStats?.average_score || 0}%`}
                subtitle="On completed quizzes"
                icon={Trophy}
              />
            </>
          )}
        </div>

        {/* Tabs for Residents and Quizzes */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="charts">Trends</TabsTrigger>
            <TabsTrigger value="residents">By Resident</TabsTrigger>
            <TabsTrigger value="quizzes">By Quiz</TabsTrigger>
          </TabsList>

          <TabsContent value="charts">
            <ProgressCharts attempts={allAttempts} isLoading={attemptsLoading} />
          </TabsContent>

          <TabsContent value="residents">
            <Card>
              <CardHeader>
                <CardTitle>Resident Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResidentsTable />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="quizzes">
            <Card>
              <CardHeader>
                <CardTitle>Quiz Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <QuizzesTable />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
