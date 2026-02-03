

# Add Free-Text Answer Question Type with Image Upload

## Overview
Enhance the quiz system to support a new question type where users can upload an image and have test-takers type their answer in a text input field (blank page style), rather than selecting from multiple choice options.

---

## What We're Building

### Current State
- Quiz questions support **Multiple Choice** and **Image Diagnosis** types
- Both use radio buttons to select from predefined options
- Images can only be added via URL (no file upload)

### New Functionality
1. **New Question Type: "Free Text Answer"** - Display an image and let users type their answer in a text input field
2. **Image File Upload** - Upload images directly from device instead of pasting URLs
3. **Flexible Answer Matching** - Compare user's typed answer against the correct answer (case-insensitive)

---

## Implementation Steps

### 1. Database Update
Add a new question type to the existing enum:
- Add `free_text` to the `quiz_question_type` enum (alongside `mcq` and `image_diagnosis`)

### 2. Storage for Quiz Images
Create RLS policies for uploading quiz images to the existing `case-images` bucket, or create a dedicated `quiz-images` storage bucket:
- Public bucket for quiz question images
- Allow authenticated users with quiz creation permissions to upload

### 3. Update QuizQuestionForm Component
Modify the question creation form to:
- Add "Free Text Answer" as a third question type option
- Replace URL input with a **file upload button** for images
- When "Free Text Answer" is selected:
  - Hide the multiple choice options section
  - Show a single "Correct Answer" text input field
- Upload image to storage and save the returned URL

### 4. Update QuizQuestion Component  
Modify the question display component to:
- Detect `free_text` question type
- Show the image prominently
- Replace radio button options with a **text input field**
- On results view: compare typed answer with correct answer (case-insensitive, trimmed)

### 5. Update Quiz Submission Logic
Modify the scoring in `useSubmitQuizAttempt`:
- For `free_text` questions: perform case-insensitive comparison of typed answer vs correct answer
- Trim whitespace before comparing

---

## Technical Details

### Files to Modify:
1. **Database Migration** - Add `free_text` to `quiz_question_type` enum
2. **`src/components/quiz/QuizQuestionForm.tsx`** - Add file upload, new question type, text input for correct answer
3. **`src/components/quiz/QuizQuestion.tsx`** - Render text input for free_text questions, handle answer comparison display
4. **`src/hooks/useQuizzes.tsx`** - Update scoring logic for free_text type, add image upload function
5. **`src/pages/QuizTake.tsx`** - Ensure text answers are captured correctly

### New Storage Bucket (Optional):
- Create `quiz-images` bucket (public) for quiz question images
- RLS policy: Faculty/Training Officers can upload, anyone authenticated can read

### UI/UX Flow:
1. **Creating a Question:**
   - Select "Free Text Answer" type
   - Click "Upload Image" button → file picker opens
   - Image uploads and preview displays
   - Enter the correct answer in text field
   - Add optional explanation

2. **Taking a Quiz:**
   - Image displays prominently
   - Text input appears below with placeholder "Type your answer..."
   - User types their diagnosis/answer
   - On submit: answers are compared case-insensitively

3. **Viewing Results:**
   - Show what user typed
   - Show correct answer
   - Green/red styling for correct/incorrect
   - Display explanation if provided

