import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface TypingState {
  isTyping: boolean;
  userId: string;
}

export function useTypingIndicator(conversationPartnerId: string | undefined) {
  const { user } = useAuth();
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastBroadcastRef = useRef<number>(0);

  // Subscribe to typing events from partner
  useEffect(() => {
    if (!user?.id || !conversationPartnerId) return;

    // Create a unique channel for this conversation pair
    const channelName = `typing:${[user.id, conversationPartnerId].sort().join("-")}`;
    
    const channel = supabase.channel(channelName);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "typing" }, (payload) => {
        const data = payload.payload as TypingState;
        
        // Only show typing indicator if it's from the partner
        if (data.userId === conversationPartnerId && data.isTyping) {
          setIsPartnerTyping(true);
          
          // Clear any existing timeout
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }
          
          // Auto-hide after 3 seconds if no new typing event
          typingTimeoutRef.current = setTimeout(() => {
            setIsPartnerTyping(false);
          }, 3000);
        } else if (data.userId === conversationPartnerId && !data.isTyping) {
          setIsPartnerTyping(false);
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }
        }
      })
      .subscribe();

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      supabase.removeChannel(channel);
    };
  }, [user?.id, conversationPartnerId]);

  // Broadcast typing status (throttled to avoid spam)
  const broadcastTyping = useCallback(
    (isTyping: boolean) => {
      if (!user?.id || !conversationPartnerId || !channelRef.current) return;

      const now = Date.now();
      // Throttle to max once per 500ms for "typing" events
      if (isTyping && now - lastBroadcastRef.current < 500) return;
      
      lastBroadcastRef.current = now;

      channelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: {
          isTyping,
          userId: user.id,
        } as TypingState,
      });
    },
    [user?.id, conversationPartnerId]
  );

  // Notify when user starts typing
  const notifyTyping = useCallback(() => {
    broadcastTyping(true);
  }, [broadcastTyping]);

  // Notify when user stops typing
  const notifyStoppedTyping = useCallback(() => {
    broadcastTyping(false);
  }, [broadcastTyping]);

  return {
    isPartnerTyping,
    notifyTyping,
    notifyStoppedTyping,
  };
}
