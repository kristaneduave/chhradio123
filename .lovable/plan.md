# Radiology Educational Platform

A comprehensive educational platform for radiology learning with case management, quizzes, collaboration tools, role-based access control, and Google Drive backup for medical institutions.

---

## ✅ Implementation Progress

### Completed:
- [x] Database schema with all tables, enums, and RLS policies
- [x] User roles system (faculty, training_officer, resident) with security definer functions
- [x] Authentication system (signup/login with role selection)
- [x] App layout with role-based sidebar navigation
- [x] Dashboard with stats and quick actions
- [x] Medical-themed design system

### In Progress:
- [ ] Case Library pages
- [ ] Quiz System pages
- [ ] Messaging system
- [ ] Discussion Forums
- [ ] Notifications
- [ ] Google Drive backup integration
- [ ] Admin panel

---

## 👥 User Roles & Permissions

### Three-tier access system:

| Permission | Faculty/Admin | Training Officer | Resident |
|------------|:-------------:|:----------------:|:--------:|
| Upload cases & files | ✅ | ✅ | ✅ |
| Take quizzes | ✅ | ✅ | ✅ |
| Participate in discussions | ✅ | ✅ | ✅ |
| Direct messaging | ✅ | ✅ | ✅ |
| Backup to Google Drive | ✅ | ✅ | ✅ |
| Create quizzes | ✅ | ✅ | ❌ |
| Review/approve resident cases | ✅ | ✅ | ❌ |
| Moderate discussions | ✅ | ✅ | ❌ |
| Send notifications | ✅ | ✅ | ❌ |
| View resident progress | ✅ | ✅ | ❌ |
| Configure Google Drive (institutional) | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| System settings | ✅ | ❌ | ❌ |

---

## 📋 Core Features

### 1. Case Library
- Upload radiology images (JPG/PNG format)
- Rich case details: clinical history, imaging findings, diagnosis, teaching points
- Categorize by modality (X-ray, CT, MRI, Ultrasound), body region, and pathology
- Case approval workflow (TOs and Faculty review resident submissions)
- Search, filter, and bookmark cases

### 2. Quiz System
- **Multiple Choice**: Standard questions with 4-5 answer options
- **Image-Based Diagnosis**: Display an image, user identifies the finding/diagnosis
- Quiz creation tools for Faculty and Training Officers
- Track quiz attempts, scores, and progress over time
- Review incorrect answers with explanations
- TOs and Faculty can view resident quiz performance

### 3. Notes & File Management
- Upload and organize study notes and documents (PDFs, images)
- Attach files to specific cases
- Personal document library per user

### 4. Messaging & Forums
- **Direct Messaging**: Private conversations between users
- **Discussion Forums**: Comment threads on cases and educational posts
- Moderation tools for TOs and Faculty (edit/delete posts)

### 5. Posts & Announcements
- Create educational posts with text and images
- Share interesting cases or teaching pearls
- Faculty and TOs can create announcements

### 6. In-App Notifications
- Manually triggered by Faculty and Training Officers
- Notify about new cases, quizzes, announcements
- Notification center to view all alerts

### 7. Progress Tracking & Analytics
- Faculty and TOs can view resident quiz scores and participation
- Individual progress dashboards for all users

### 8. Google Drive Backup
- **Institutional Setup**: Faculty configures one Google Drive account for the entire institution
- **All users can backup**: Cases, notes, documents, and quiz data exports
- **Manual backup**: Click a button to backup selected content anytime
- **Scheduled automatic backup**: Configure daily/weekly backups
- Organized folder structure in Google Drive (by user, content type, date)
- Backup history and status tracking

### 9. Admin Panel (Faculty Only)
- User management (add, edit, assign roles)
- Google Drive integration settings
- Content moderation and system settings

---

## 🎨 User Interface

- **Dashboard**: Overview of recent cases, pending quizzes, unread messages, notifications
- **Case Browser**: Grid/list view with filters, search, and approval status
- **Case Viewer**: Full case details with image gallery
- **Quiz Center**: Take quizzes, create quizzes (TOs/Faculty), view results
- **Messages**: Inbox with conversation threads
- **Forums**: Discussion boards organized by topic
- **My Library**: Personal notes, bookmarks, and uploads
- **Backup Center**: Manual backup, scheduled backup settings, backup history
- **Progress Dashboard**: View quiz performance and activity (TOs/Faculty see resident data)
- **Admin Panel**: User management, Google Drive setup, and system settings (Faculty only)

---

## 🔧 Technical Implementation

- **Backend**: Lovable Cloud with Supabase
- **Authentication**: Email/password signup with role assignment (Faculty, Training Officer, Resident)
- **Database**: Cases, quizzes, messages, forums, notifications, user roles, backup logs
- **Storage**: Secure Supabase buckets for radiology images and documents
- **Google Drive**: OAuth integration via Google Drive connector for institutional backup
- **Security**: Row-level security policies based on user roles with separate `user_roles` table

