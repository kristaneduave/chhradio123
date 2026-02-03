
# Mobile-First Design Overhaul

## Overview
This plan transforms the RadLearn radiology educational platform into a mobile-optimized experience. The current design works on desktop but has several friction points on smaller screens that make it difficult to use on phones and tablets.

---

## Current Issues Identified

1. **Navigation**: Sidebar-based navigation requires extra tap to open on mobile
2. **Quiz Cards**: Button layout breaks on small screens with Edit/Start buttons side-by-side
3. **Quiz Taking**: Progress header and result actions cramped on mobile
4. **Forms**: Quiz creation form has horizontal layouts that don't stack properly
5. **Touch Targets**: Many buttons and interactive elements are too small for reliable touch
6. **Content Density**: Cards and content areas have desktop-oriented padding

---

## Implementation Plan

### 1. Mobile Bottom Navigation Bar
Add a dedicated bottom navigation bar for mobile devices that provides quick access to main features:
- Dashboard, Quizzes, Cases (future), Messages (future), Profile
- Only visible on mobile (hidden on tablet/desktop)
- Fixed to bottom of screen with proper safe area handling
- Active state highlighting for current route

**Files to create:**
- `src/components/layout/MobileNav.tsx` - Bottom navigation component

**Files to modify:**
- `src/components/layout/AppLayout.tsx` - Conditionally render mobile nav and adjust main content padding

### 2. Improved QuizCard for Mobile
Restructure the quiz card layout to be fully responsive:
- Stack title, description, and metadata vertically
- Full-width action buttons on mobile that stack vertically
- Larger touch targets (minimum 44x44px)
- Better badge positioning

**Files to modify:**
- `src/components/quiz/QuizCard.tsx`

### 3. Mobile-Optimized Quiz Taking Experience
Enhance the quiz interface for touch devices:
- Sticky progress bar at top
- Larger answer selection areas with better touch feedback
- Full-width submit button
- Results header that stacks on mobile
- Swipe-friendly question navigation (future enhancement)

**Files to modify:**
- `src/pages/QuizTake.tsx`
- `src/components/quiz/QuizQuestion.tsx`

### 4. Touch-Friendly Quiz Creation
Redesign the quiz creation forms for mobile:
- Full-width form fields
- Larger upload button with clearer visual state
- Stacked action buttons
- Better image preview sizing
- Improved option input with larger delete buttons

**Files to modify:**
- `src/pages/QuizCreate.tsx`
- `src/pages/QuizEdit.tsx`
- `src/components/quiz/QuizQuestionForm.tsx`

### 5. Responsive Dashboard
Optimize dashboard for mobile viewing:
- Single column stats grid on mobile
- Collapsible sections for quick actions and activity
- Larger touch targets for action items

**Files to modify:**
- `src/pages/Dashboard.tsx`

### 6. Improved Quizzes List Page
Better mobile experience for browsing quizzes:
- Single column grid on mobile
- Full-width search input
- Tab navigation that scrolls horizontally if needed
- Pull-to-refresh indication (visual only)

**Files to modify:**
- `src/pages/Quizzes.tsx`

### 7. Mobile-Optimized Auth Page
Already reasonably mobile-friendly but needs minor adjustments:
- Ensure form inputs have proper touch sizing
- Add viewport-aware padding for keyboard appearance

**Files to modify:**
- `src/pages/Auth.tsx` (minor adjustments)

### 8. Global Mobile Utilities
Add utility classes and styles for mobile optimization:
- Safe area padding utilities for notched devices
- Touch-action utilities for better scrolling
- Focus-visible states for accessibility

**Files to modify:**
- `src/index.css` - Add mobile utility classes

---

## Technical Details

### Mobile Navigation Component Structure

```text
+----------------------------------+
|        Main Content Area         |
|                                  |
|                                  |
+----------------------------------+
| [Home] [Quiz] [Cases] [Profile]  |  <- Fixed bottom nav (mobile only)
+----------------------------------+
```

### Responsive Breakpoints Strategy
- **Mobile**: < 640px (sm) - Single column, bottom nav, stacked layouts
- **Tablet**: 640px - 1024px - Two column grids, sidebar overlay
- **Desktop**: > 1024px - Full sidebar, multi-column layouts

### Touch Target Guidelines
- Minimum 44x44px for all interactive elements
- 8px minimum spacing between touch targets
- Visual feedback on touch (active states)

### Key CSS Changes
- Add `pb-safe` utility for bottom safe area (iPhone notch)
- Increase default button padding on mobile
- Use `min-h-[44px]` for all buttons and inputs on mobile
- Add `touch-manipulation` for faster touch response

---

## Files Summary

**New Files:**
1. `src/components/layout/MobileNav.tsx` - Bottom navigation for mobile

**Modified Files:**
1. `src/components/layout/AppLayout.tsx` - Mobile nav integration, content padding
2. `src/components/quiz/QuizCard.tsx` - Responsive card layout
3. `src/components/quiz/QuizQuestion.tsx` - Touch-optimized answers
4. `src/components/quiz/QuizQuestionForm.tsx` - Mobile form improvements
5. `src/pages/Dashboard.tsx` - Single column mobile layout
6. `src/pages/Quizzes.tsx` - Mobile list improvements
7. `src/pages/QuizTake.tsx` - Mobile quiz experience
8. `src/pages/QuizCreate.tsx` - Mobile creation flow
9. `src/pages/QuizEdit.tsx` - Mobile edit flow
10. `src/pages/Auth.tsx` - Minor mobile tweaks
11. `src/index.css` - Mobile utility classes

---

## Expected Outcome
After implementation:
- Single-hand usability on mobile phones
- Consistent experience across all screen sizes
- Faster navigation with bottom nav bar
- Easier quiz taking with larger touch targets
- Improved form input on touch devices
- Professional appearance maintained on all devices
