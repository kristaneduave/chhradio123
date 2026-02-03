import { useAuth } from "@/hooks/useAuth";
import { useUnreadCount } from "@/hooks/useMessages";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  FolderOpen,
  FileQuestion,
  MessageSquare,
  Bell,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function Dashboard() {
  const { profile, role, isFaculty, canModerate } = useAuth();
  const { data: unreadMessageCount } = useUnreadCount();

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

  // Quick stats (placeholder data - will be connected to real data)
  const stats = [
    {
      title: "Cases Submitted",
      value: "12",
      change: "+3 this week",
      icon: FolderOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      title: "Quizzes Completed",
      value: "8",
      change: "85% avg score",
      icon: FileQuestion,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    },
    {
      title: "Unread Messages",
      value: unreadMessageCount?.toString() || "0",
      change: unreadMessageCount && unreadMessageCount > 0 ? `${unreadMessageCount} new` : "All caught up",
      icon: MessageSquare,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      href: "/messages",
    },
    {
      title: "Notifications",
      value: "5",
      change: "1 urgent",
      icon: Bell,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
    },
  ];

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
            href: "/cases?status=pending",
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

  // Recent activity (placeholder)
  const recentActivity = [
    {
      type: "case",
      title: "Chest X-Ray - Pneumothorax",
      status: "approved",
      time: "2 hours ago",
    },
    {
      type: "quiz",
      title: "Abdominal CT Interpretation",
      status: "completed",
      time: "Yesterday",
    },
    {
      type: "case",
      title: "MRI Brain - Multiple Sclerosis",
      status: "pending",
      time: "2 days ago",
    },
  ];

  return (
    <AppLayout
      title={`${getGreeting()}, ${profile?.display_name || "there"}!`}
      description={`Welcome to your ${getRoleLabel()} dashboard`}
    >
      <div className="space-y-4 sm:space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const cardContent = (
              <Card className={stat.href ? "hover:bg-accent/50 transition-colors cursor-pointer h-full" : "h-full"}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-6 sm:pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-1.5 sm:p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-3 w-3 sm:h-4 sm:w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
                  <div className="text-xl sm:text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" />
                    <span className="truncate">{stat.change}</span>
                  </p>
                </CardContent>
              </Card>
            );
            
            return stat.href ? (
              <Link key={stat.title} to={stat.href} className="block">
                {cardContent}
              </Link>
            ) : (
              <div key={stat.title}>{cardContent}</div>
            );
          })}
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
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

          {/* Recent Activity */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Recent Activity</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Your latest cases and quizzes</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3 sm:space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b last:border-0 gap-2"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    {activity.status === "approved" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    )}
                    {activity.status === "completed" && (
                      <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0" />
                    )}
                    {activity.status === "pending" && (
                      <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs shrink-0 ${
                      activity.status === "approved"
                        ? "status-approved"
                        : activity.status === "completed"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                        : "status-pending"
                    }`}
                  >
                    {activity.status}
                  </Badge>
                </div>
              ))}
              <Button variant="ghost" className="w-full mt-2 min-h-[44px] touch-manipulation" asChild>
                <Link to="/library">
                  View all activity
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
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
                  <Link to="/cases?status=pending">Review Cases</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
