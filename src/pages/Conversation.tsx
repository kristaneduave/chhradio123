import { useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "@/components/messages/MessageBubble";
import { MessageInput } from "@/components/messages/MessageInput";
import { TypingIndicator } from "@/components/messages/TypingIndicator";
import { useMessages, useSendMessage, useMarkAsRead, useUserProfile } from "@/hooks/useMessages";
import { useMessageReactions, useToggleReaction } from "@/hooks/useMessageReactions";
import { useTypingIndicator } from "@/hooks/useTypingIndicator";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { format, isSameDay } from "date-fns";

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function DateSeparator({ date }: { date: Date }) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let label: string;
  if (isSameDay(date, today)) {
    label = "Today";
  } else if (isSameDay(date, yesterday)) {
    label = "Yesterday";
  } else {
    label = format(date, "MMMM d, yyyy");
  }

  return (
    <div className="flex items-center justify-center my-4">
      <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
        {label}
      </span>
    </div>
  );
}

export default function Conversation() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading: messagesLoading } = useMessages(userId);
  const { data: partnerProfile, isLoading: profileLoading } = useUserProfile(userId);
  const sendMessage = useSendMessage();
  const markAsRead = useMarkAsRead(userId);
  const { isPartnerTyping, notifyTyping, notifyStoppedTyping } = useTypingIndicator(userId);
  const toggleReaction = useToggleReaction();

  // Get all message IDs for reactions query
  const messageIds = useMemo(() => messages?.map((m) => m.id) || [], [messages]);
  const { data: reactionsMap } = useMessageReactions(messageIds);

  // Mark messages as read when viewing
  useEffect(() => {
    if (userId && messages?.some((m) => m.sender_id === userId && !m.read_at)) {
      markAsRead.mutate();
    }
  }, [userId, messages]);

  // Auto-scroll to bottom on new messages or when partner starts typing
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPartnerTyping]);

  const handleSend = (content: string) => {
    if (userId) {
      sendMessage.mutate({ receiverId: userId, content });
    }
  };

  const handleReact = (messageId: string, emoji: string) => {
    toggleReaction.mutate({ messageId, emoji });
  };

  // Group messages by date
  const groupedMessages = messages?.reduce((groups, message) => {
    const date = format(new Date(message.created_at), "yyyy-MM-dd");
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, typeof messages>);

  const isLoading = messagesLoading || profileLoading;

  const headerContent = (
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 -ml-2"
        onClick={() => navigate("/messages")}
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      {profileLoading ? (
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-4 w-24" />
        </div>
      ) : (
        <Link to={`/profile/${userId}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Avatar className="h-10 w-10">
            <AvatarImage src={partnerProfile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(partnerProfile?.display_name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">
              {partnerProfile?.display_name || "Unknown User"}
            </p>
            {isPartnerTyping && (
              <p className="text-xs text-muted-foreground animate-pulse">
                typing...
              </p>
            )}
          </div>
        </Link>
      )}
    </div>
  );

  return (
    <AppLayout
      title=""
      description=""
      customHeader={headerContent}
      noPadding
    >
      <div className="flex flex-col h-[calc(100vh-8rem)] sm:h-[calc(100vh-10rem)]">
        {/* Messages Area */}
        <ScrollArea className="flex-1 px-3 sm:px-4" ref={scrollRef}>
          <div className="py-4 flex flex-col gap-2">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
                  >
                    <Skeleton className="h-12 w-48 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : messages?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="p-4 rounded-full bg-muted mb-4">
                  <MessageSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-lg mb-1">Start the conversation</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Send a message to {partnerProfile?.display_name || "this user"} to begin chatting.
                </p>
              </div>
            ) : (
              Object.entries(groupedMessages || {}).map(([date, dayMessages]) => (
                <div key={date}>
                  <DateSeparator date={new Date(date)} />
                  <div className="flex flex-col gap-2">
                    {dayMessages?.map((message, index) => {
                      const isSent = message.sender_id === user?.id;
                      const prevMessage = dayMessages?.[index - 1];
                      const showTimestamp =
                        !prevMessage ||
                        new Date(message.created_at).getTime() -
                          new Date(prevMessage.created_at).getTime() >
                          5 * 60 * 1000; // 5 minutes

                      return (
                        <MessageBubble
                          key={message.id}
                          messageId={message.id}
                          content={message.content}
                          timestamp={message.created_at}
                          isSent={isSent}
                          showTimestamp={showTimestamp}
                          reactions={reactionsMap?.[message.id] || []}
                          onReact={(emoji) => handleReact(message.id, emoji)}
                          isRead={isSent && !!message.read_at}
                        />
                      );
                    })}
                  </div>
                </div>
              ))
            )}
            {/* Typing Indicator */}
            {isPartnerTyping && (
              <TypingIndicator 
                name={partnerProfile?.display_name || undefined} 
                className="self-start"
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="shrink-0 border-t pb-safe sm:pb-0">
          <MessageInput
            onSend={handleSend}
            onTyping={notifyTyping}
            onStoppedTyping={notifyStoppedTyping}
            disabled={sendMessage.isPending}
            placeholder={`Message ${partnerProfile?.display_name || "..."}`}
          />
        </div>
      </div>
    </AppLayout>
  );
}
