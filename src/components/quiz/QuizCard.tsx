import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileQuestion, Play, Edit, Eye } from "lucide-react";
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
    <Card className="hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-3 flex-1">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base sm:text-lg line-clamp-2">{title}</CardTitle>
            <div className="flex gap-1.5 shrink-0">
              {!isPublished && (
                <Badge variant="outline" className="text-muted-foreground text-xs">
                  Draft
                </Badge>
              )}
              {hasAttempted && lastScore !== null && (
                <Badge variant="secondary" className="text-xs">
                  {lastScore}%
                </Badge>
              )}
            </div>
          </div>
          {description && (
            <CardDescription className="line-clamp-2 text-sm">{description}</CardDescription>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Question count */}
        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mb-3">
          <FileQuestion className="h-4 w-4" />
          <span>{questionCount} questions</span>
        </div>
        
        {/* Action buttons - stacked on mobile */}
        <div className="flex flex-col sm:flex-row gap-2">
          {canCreateQuizzes && isOwner && (
            <Button variant="outline" size="default" asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
              <Link to={`/quizzes/${id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Link>
            </Button>
          )}
          {isPublished ? (
            <Button size="default" asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
              <Link to={`/quizzes/${id}`}>
                {hasAttempted ? (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Review
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Quiz
                  </>
                )}
              </Link>
            </Button>
          ) : (
            <Button size="default" variant="outline" asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
              <Link to={`/quizzes/${id}`}>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
