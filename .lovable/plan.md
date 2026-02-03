

# Forums Feature Implementation

## Overview
This plan adds a community discussion forums feature to RadLearn, allowing users to create discussion threads, post replies, and engage in educational conversations. Threads can be standalone or linked to specific radiology cases for case-based discussions.

---

## Database Infrastructure

The database is already set up with the required tables:

**discussion_threads table:**
- `id`, `title`, `description`, `created_by`, `case_id` (optional)
- `is_pinned`, `is_locked`, `created_at`, `updated_at`
- RLS policies allow authenticated users to view/create threads
- Moderators (Faculty/TO) can pin, lock, and delete threads

**discussion_posts table:**
- `id`, `thread_id`, `user_id`, `content`, `created_at`, `updated_at`
- RLS policies allow authenticated users to view/create posts
- Users can edit/delete their own posts; moderators can moderate all posts

**Required Database Change:**
Enable real-time updates on both tables for live discussion updates.

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.discussion_threads;
ALTER PUBLICATION supabase_realtime ADD TABLE public.discussion_posts;
```

---

## System Architecture

```text
Forums List Page (/forums)
+--------------------------------------------------+
|  [Search]                       [+ New Thread]   |
+--------------------------------------------------+
|  📌 Pinned Threads                               |
|  +--------------------------------------------+  |
|  | [Pin] Title           | 15 replies | 2h ago|  |
|  +--------------------------------------------+  |
|                                                  |
|  All Threads                                     |
|  +--------------------------------------------+  |
|  | Avatar | Thread Title    | 5 replies | 1d  |  |
|  | Avatar | Another Thread  | 12 replies| 3d  |  |
|  | 🔒     | Locked Thread   | 8 replies | 1w  |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+

Thread View Page (/forums/:threadId)
+--------------------------------------------------+
|  [Back] Thread Title               [🔒 Lock] [📌]|
|  Posted by User • 2 days ago                     |
|  Optional: 🔗 Related Case: Chest X-Ray          |
+--------------------------------------------------+
|  Thread description/initial post                 |
+--------------------------------------------------+
|  Replies (15)                                    |
|  +--------------------------------------------+  |
|  | Avatar | User Name • 1h ago                |  |
|  |        | Reply content here...             |  |
|  |        |              [Edit] [Delete]      |  |
|  +--------------------------------------------+  |
|  | Avatar | Another User • 30m ago            |  |
|  |        | Another reply...                  |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+
| [Write a reply...]                    [Post]     |
+--------------------------------------------------+
```

---

## Implementation Plan

### 1. Create useForums Hook
Create a hook for all forum operations following the existing pattern (similar to `useQuizzes.tsx`):

**Queries:**
- `useThreads()` - Fetch all threads with post count, author info, sorted by pinned first, then by latest activity
- `useThread(threadId)` - Fetch single thread with author profile
- `useThreadPosts(threadId)` - Fetch all posts for a thread with author profiles

**Mutations:**
- `useCreateThread()` - Create new discussion thread
- `useUpdateThread()` - Update thread (for editing or pin/lock by moderators)
- `useDeleteThread()` - Delete thread (moderators only)
- `useCreatePost()` - Add reply to thread
- `useUpdatePost()` - Edit own post
- `useDeletePost()` - Delete post (own or moderator)

**Real-time:**
- Subscribe to new posts in active thread
- Update thread list when new posts arrive

**File to create:**
- `src/hooks/useForums.tsx`

---

### 2. Create Forums List Page
Main forums page showing all discussion threads:

**Features:**
- Search threads by title/description
- Pinned threads shown at top with pin icon
- Each row shows: author avatar, title, reply count, last activity time
- Locked threads show lock icon
- Case-linked threads show case badge
- "New Thread" button for authenticated users
- Empty state for no threads

**File to create:**
- `src/pages/Forums.tsx`

---

### 3. Create Thread View Page
Individual thread with all replies:

**Features:**
- Header with thread title, author, timestamp
- Link to related case (if case_id exists)
- Original post/description
- Chronological list of replies
- Each reply shows: author avatar, name, timestamp, content
- Edit/Delete buttons on user's own posts
- Moderator controls: Pin, Lock, Delete buttons
- Reply input at bottom (disabled if thread is locked)
- Auto-scroll and real-time updates for new replies

**File to create:**
- `src/pages/ForumThread.tsx`

---

### 4. Create Supporting Components
Build reusable forum UI components:

**ThreadCard.tsx:**
- Displays thread preview in list
- Shows pin/lock status, reply count, last activity
- Case badge if linked to case
- Author avatar and name

**ThreadReply.tsx:**
- Individual reply display
- Author info with avatar
- Timestamp formatting (relative time)
- Edit/Delete actions for own posts
- Moderator delete option

**CreateThreadDialog.tsx:**
- Modal form for new thread
- Title, description inputs
- Optional case selector dropdown
- Form validation

**Files to create:**
- `src/components/forums/ThreadCard.tsx`
- `src/components/forums/ThreadReply.tsx`
- `src/components/forums/CreateThreadDialog.tsx`
- `src/components/forums/ReplyInput.tsx`

---

### 5. Update App Routes
Add forum routes to the application.

**Routes to add:**
- `/forums` - Forums list page
- `/forums/:threadId` - Thread view page

**File to modify:**
- `src/App.tsx`

---

## Technical Details

### Thread Query with Reply Count
```typescript
// Fetch threads with post count and author profile
const { data: threads } = await supabase
  .from("discussion_threads")
  .select(`
    *,
    author:profiles!discussion_threads_created_by_fkey(display_name, avatar_url),
    posts:discussion_posts(count)
  `)
  .order("is_pinned", { ascending: false })
  .order("updated_at", { ascending: false });
```

### Real-time Subscription for Thread Posts
```typescript
useEffect(() => {
  const channel = supabase
    .channel(`forum-thread-${threadId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'discussion_posts',
        filter: `thread_id=eq.${threadId}`,
      },
      (payload) => {
        queryClient.invalidateQueries(['thread-posts', threadId]);
      }
    )
    .subscribe();

  return () => { supabase.removeChannel(channel); };
}, [threadId]);
```

### Moderator Controls
Faculty and Training Officers can:
- Pin/unpin threads (pinned threads appear at top)
- Lock/unlock threads (locked threads disable new replies)
- Delete any thread or post

---

## Mobile-First Design Principles
- Touch-friendly thread cards (min-height 64px)
- Full-width reply input on mobile
- Swipe-back friendly on thread view
- Sticky header with back button
- Bottom sheet for moderator actions on mobile

---

## Files Summary

**New Files (8):**
1. `src/hooks/useForums.tsx` - All forum hooks and real-time subscriptions
2. `src/pages/Forums.tsx` - Forums list page
3. `src/pages/ForumThread.tsx` - Thread view page
4. `src/components/forums/ThreadCard.tsx` - Thread preview card
5. `src/components/forums/ThreadReply.tsx` - Reply component
6. `src/components/forums/CreateThreadDialog.tsx` - New thread modal
7. `src/components/forums/ReplyInput.tsx` - Reply input component
8. Database migration for realtime

**Modified Files (1):**
1. `src/App.tsx` - Add forum routes

---

## Expected Outcome
After implementation:
- Users can browse all community discussion threads
- Pinned threads always appear at the top
- Users can create new threads with optional case linking
- Full reply functionality with real-time updates
- Moderators can manage threads (pin, lock, delete)
- Mobile-optimized interface matching existing app patterns
- Case-linked discussions for collaborative learning

