import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, FileQuestion, Play, Edit, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface QuizCardProps {
  id: string;
  title: string;
  description: string | null;
  questionCount: number;
  isPublished: boolean;
  createdBy: string | null;
  hasAttempted?: boolean;
  lastScore?: number | null;
}

export function QuizCard({
  id,
  title,
  description,
  questionCount,
  isPublished,
  createdBy,
  hasAttempted,
  lastScore,
}: QuizCardProps) {
  const { canCreateQuizzes, user } = useAuth();
  const isOwner = user?.id === createdBy;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{title}</CardTitle>
            {description && (
              <CardDescription className="line-clamp-2">{description}</CardDescription>
            )}
          </div>
          <div className="flex gap-2">
            {!isPublished && (
              <Badge variant="outline" className="text-muted-foreground">
                Draft
              </Badge>
            )}
            {hasAttempted && lastScore !== null && (
              <Badge variant="secondary">
                Score: {lastScore}%
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileQuestion className="h-4 w-4" />
              {questionCount} questions
            </span>
          </div>
          <div className="flex gap-2">
            {canCreateQuizzes && isOwner && (
              <Button variant="outline" size="sm" asChild>
                <Link to={`/quizzes/${id}/edit`}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Link>
              </Button>
            )}
            {isPublished ? (
              <Button size="sm" asChild>
                <Link to={`/quizzes/${id}`}>
                  {hasAttempted ? (
                    <>
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-1" />
                      Start
                    </>
                  )}
                </Link>
              </Button>
            ) : (
              <Button size="sm" variant="outline" asChild>
                <Link to={`/quizzes/${id}`}>
                  <Eye className="h-4 w-4 mr-1" />
                  Preview
                </Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
