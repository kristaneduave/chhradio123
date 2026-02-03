
# Messaging System Implementation

## Overview
This plan implements a complete messaging system for RadLearn, enabling users to communicate with each other through private conversations. The system includes an inbox view, conversation threads, real-time message updates, and a mobile-optimized interface.

---

## Database Infrastructure

The `messages` table already exists with the correct structure:
- `id`, `sender_id`, `receiver_id`, `content`, `created_at`, `read_at`
- RLS policies are in place for viewing, sending, and marking as read

**Required Database Change:**
Enable real-time updates on the messages table so users see new messages instantly without refreshing.

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
```

---

## System Architecture

```text
Messages Page (/messages)
+------------------------------------------+
|  [Search Users]              [New Message]|
+------------------------------------------+
|  Conversation List                        |
|  +--------------------------------------+ |
|  | Avatar | Name      | Last msg | Time | |
|  | Avatar | Name      | Last msg | Time | |
|  | Avatar | Name (unread badge)  | Time | |
|  +--------------------------------------+ |
+------------------------------------------+

Conversation View (/messages/:userId)
+------------------------------------------+
|  [Back]  User Name              [Info]   |
+------------------------------------------+
|                                          |
|  [Their message bubble]                  |
|                  [Your message bubble]   |
|  [Their message bubble]                  |
|                                          |
+------------------------------------------+
| [Type a message...]          [Send btn]  |
+------------------------------------------+
```

---

## Implementation Plan

### 1. Create useMessages Hook
Create a comprehensive hook for all messaging operations:
- `useConversations()` - Fetch all unique conversations with last message and unread count
- `useMessages(userId)` - Fetch messages with a specific user
- `useSendMessage()` - Mutation to send a new message
- `useMarkAsRead(userId)` - Mutation to mark conversation as read
- `useUnreadCount()` - Get total unread message count
- Real-time subscription for live updates

**File to create:**
- `src/hooks/useMessages.tsx`

### 2. Create Messages Inbox Page
Main inbox showing all conversations:
- List of conversations sorted by most recent message
- Each row shows: user avatar, display name, message preview, timestamp
- Unread indicator (badge with count or dot)
- Search/filter users
- "New Message" button to start a conversation
- Empty state for no conversations

**File to create:**
- `src/pages/Messages.tsx`

### 3. Create Conversation View Page
Individual conversation thread:
- Header with user info and back button
- Scrollable message area with chat bubbles
- Messages grouped by date
- Sender messages aligned right (blue)
- Receiver messages aligned left (gray)
- Timestamps on messages
- Auto-scroll to bottom on new messages
- Message input with send button
- Mark messages as read when viewing

**File to create:**
- `src/pages/Conversation.tsx`

### 4. Create Supporting Components
Build reusable messaging UI components:

**ConversationList.tsx:**
- Renders list of conversation previews
- Handles loading and empty states
- Click navigates to conversation

**MessageBubble.tsx:**
- Individual message display
- Different styling for sent vs received
- Timestamp formatting

**NewMessageDialog.tsx:**
- Modal to select a user to message
- Search users by name
- Create new conversation

**Files to create:**
- `src/components/messages/ConversationList.tsx`
- `src/components/messages/MessageBubble.tsx`
- `src/components/messages/NewMessageDialog.tsx`
- `src/components/messages/MessageInput.tsx`

### 5. Update Navigation
Add Messages to the mobile navigation with unread badge indicator.

**Files to modify:**
- `src/components/layout/MobileNav.tsx` - Add messages icon with badge
- `src/components/layout/AppSidebar.tsx` - Add unread count badge
- `src/App.tsx` - Add routes for /messages and /messages/:userId

### 6. Update Dashboard
Connect the "Unread Messages" stat to real data.

**File to modify:**
- `src/pages/Dashboard.tsx`

---

## Technical Details

### Real-time Subscription Pattern
```typescript
useEffect(() => {
  const channel = supabase
    .channel('messages-realtime')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${user.id}`,
      },
      (payload) => {
        queryClient.invalidateQueries(['conversations']);
        queryClient.invalidateQueries(['messages', senderId]);
      }
    )
    .subscribe();

  return () => { supabase.removeChannel(channel); };
}, [user.id]);
```

### Conversation Query Pattern
Conversations are derived by querying messages where the current user is sender OR receiver, then grouping by the other party:

```typescript
// Get distinct conversation partners
const { data: sentTo } = await supabase
  .from('messages')
  .select('receiver_id')
  .eq('sender_id', userId);

const { data: receivedFrom } = await supabase
  .from('messages')
  .select('sender_id')
  .eq('receiver_id', userId);

// Combine and deduplicate to get all conversation partners
```

### Mobile-First Design Principles
- Touch-friendly message input (min-height 44px)
- Swipe-back gesture friendly on conversation view
- Sticky header with back button
- Keyboard-aware input that stays above keyboard
- Full-width send button on mobile

---

## Files Summary

**New Files (8):**
1. `src/hooks/useMessages.tsx` - All messaging hooks and real-time subscriptions
2. `src/pages/Messages.tsx` - Inbox/conversation list page
3. `src/pages/Conversation.tsx` - Individual conversation thread
4. `src/components/messages/ConversationList.tsx` - Conversation preview list
5. `src/components/messages/MessageBubble.tsx` - Chat bubble component
6. `src/components/messages/NewMessageDialog.tsx` - New conversation modal
7. `src/components/messages/MessageInput.tsx` - Message compose input
8. Database migration for realtime

**Modified Files (4):**
1. `src/App.tsx` - Add message routes
2. `src/components/layout/MobileNav.tsx` - Add messages with badge
3. `src/components/layout/AppSidebar.tsx` - Add unread badge to sidebar
4. `src/pages/Dashboard.tsx` - Connect real unread count

---

## Expected Outcome
After implementation:
- Users can view all their conversations in a clean inbox
- Real-time message delivery without page refresh
- Unread message indicators throughout the app
- Mobile-optimized chat interface with touch-friendly inputs
- Seamless navigation between inbox and conversations
- Users can start new conversations with any platform user
