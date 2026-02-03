import { useMemo } from "react";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { QuizAttemptStats } from "@/hooks/useProgressTracking";

interface ProgressChartsProps {
  attempts: QuizAttemptStats[] | undefined;
  isLoading: boolean;
}

export function ProgressCharts({ attempts, isLoading }: ProgressChartsProps) {
  // Calculate daily score trends for the last 30 days
  const scoreTrendData = useMemo(() => {
    if (!attempts) return [];

    const endDate = new Date();
    const startDate = subDays(endDate, 29);
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const dayAttempts = attempts.filter((a) => {
        if (!a.completed_at) return false;
        const attemptDate = new Date(a.completed_at);
        return attemptDate >= dayStart && attemptDate < dayEnd;
      });

      const scores = dayAttempts
        .filter((a) => a.score !== null && a.total_questions !== null && a.total_questions > 0)
        .map((a) => (a.score! / a.total_questions!) * 100);

      const avgScore = scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
        : null;

      return {
        date: format(day, "MMM d"),
        avgScore,
        attempts: dayAttempts.length,
      };
    });
  }, [attempts]);

  // Calculate weekly activity data
  const weeklyActivityData = useMemo(() => {
    if (!attempts) return [];

    const endDate = new Date();
    const weeks: { start: Date; end: Date; label: string }[] = [];

    for (let i = 7; i >= 0; i--) {
      const weekEnd = subDays(endDate, i * 7);
      const weekStart = subDays(weekEnd, 6);
      weeks.push({
        start: startOfDay(weekStart),
        end: new Date(startOfDay(weekEnd).getTime() + 86400000),
        label: `Week of ${format(weekStart, "MMM d")}`,
      });
    }

    return weeks.map(({ start, end, label }) => {
      const weekAttempts = attempts.filter((a) => {
        const attemptDate = new Date(a.created_at);
        return attemptDate >= start && attemptDate < end;
      });

      const completedAttempts = weekAttempts.filter((a) => a.completed_at !== null);

      const scores = completedAttempts
        .filter((a) => a.score !== null && a.total_questions !== null && a.total_questions > 0)
        .map((a) => (a.score! / a.total_questions!) * 100);

      return {
        week: label,
        shortWeek: format(start, "M/d"),
        totalAttempts: weekAttempts.length,
        completed: completedAttempts.length,
        avgScore: scores.length > 0
          ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
          : 0,
      };
    });
  }, [attempts]);

  // Calculate score distribution
  const scoreDistribution = useMemo(() => {
    if (!attempts) return [];

    const completedAttempts = attempts.filter(
      (a) => a.completed_at && a.score !== null && a.total_questions !== null && a.total_questions > 0
    );

    const buckets = [
      { range: "0-20%", min: 0, max: 20, count: 0 },
      { range: "21-40%", min: 21, max: 40, count: 0 },
      { range: "41-60%", min: 41, max: 60, count: 0 },
      { range: "61-80%", min: 61, max: 80, count: 0 },
      { range: "81-100%", min: 81, max: 100, count: 0 },
    ];

    completedAttempts.forEach((a) => {
      const score = (a.score! / a.total_questions!) * 100;
      const bucket = buckets.find((b) => score >= b.min && score <= b.max);
      if (bucket) bucket.count++;
    });

    return buckets;
  }, [attempts]);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-[300px]" />
        <Skeleton className="h-[300px]" />
        <Skeleton className="h-[300px] md:col-span-2" />
      </div>
    );
  }

  const hasData = attempts && attempts.length > 0;

  if (!hasData) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-[200px] text-muted-foreground">
          No quiz attempt data available for charts.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Daily Score Trend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Daily Average Score (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoreTrendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <p className="font-medium">{label}</p>
                        {data.avgScore !== null ? (
                          <>
                            <p className="text-sm text-muted-foreground">
                              Avg Score: <span className="font-medium text-foreground">{data.avgScore}%</span>
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Attempts: <span className="font-medium text-foreground">{data.attempts}</span>
                            </p>
                          </>
                        ) : (
                          <p className="text-sm text-muted-foreground">No completed quizzes</p>
                        )}
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="avgScore"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Activity */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Weekly Quiz Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivityData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="shortWeek"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <p className="font-medium">{data.week}</p>
                        <p className="text-sm text-muted-foreground">
                          Total: <span className="font-medium text-foreground">{data.totalAttempts}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Completed: <span className="font-medium text-foreground">{data.completed}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Avg Score: <span className="font-medium text-foreground">{data.avgScore}%</span>
                        </p>
                      </div>
                    );
                  }}
                />
                <Legend />
                <Bar
                  dataKey="totalAttempts"
                  name="Total Attempts"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="hsl(var(--primary) / 0.5)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Score Distribution */}
      <Card className="md:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Score Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <p className="font-medium">{data.range}</p>
                        <p className="text-sm text-muted-foreground">
                          Quizzes: <span className="font-medium text-foreground">{data.count}</span>
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary) / 0.2)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
