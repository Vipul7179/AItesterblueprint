# Master Prompt: Build JobFitTracker – Intelligent Job Search Management Platform

## 1. Project Overview

Build a premium, modern, fully functional Job Application Management Platform called **JobFitTracker**.

This is a competition project. The goal is to create a significantly better experience than a basic job tracker, combining beautiful design, practical functionality, smooth interactions, and intelligent job-search management.

The application must be production-quality, responsive, and deployable on Vercel.

### Important Project Instructions

- Existing project directory: `AITester/JobFitTracker`
- Build the application entirely inside this directory.
- Do not modify or overwrite files belonging to other AITester projects.
- Use Next.js with TypeScript and App Router.
- Do not use Vite.
- Build a working application, not just a UI prototype.
- All job data must persist after refreshing the browser.
- No backend or authentication is required in this version.
- Use IndexedDB for persistent local storage.
- Ensure the application builds successfully and is compatible with Vercel deployment.

## 2. Technology Stack

Use the following technologies:

- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- UI components: shadcn/ui where appropriate
- Icons: Lucide React
- Animations: Framer Motion or Motion
- Drag and Drop: @dnd-kit
- Local Database: IndexedDB using the idb library
- Charts: Recharts
- Notifications: Sonner
- Deployment: Vercel

Use stable, compatible package versions.

## 3. Visual Identity and Design System

Create a distinctive visual identity inspired by a premium physical paper notebook, combined with a modern SaaS dashboard.

The application should feel like a beautifully organized personal career journal.

### Background and Appearance

- Primary background: warm ivory / cream paper.
- Add a very subtle paper grain or paper texture.
- Use delicate horizontal notebook ruling or subtle dotted grid patterns.
- Cards should look like clean paper sheets with soft shadows.
- Use thin borders and restrained colors.
- Use dark charcoal or ink-like typography.
- Accent colors: muted sage green, warm brown, soft terracotta and muted blue.
- Use handwritten-style typography sparingly for small notebook labels or decorative details.
- Use professional sans-serif typography for all important information.

Avoid making the interface look like a children's notebook, a school assignment, or an ordinary admin template.

The result should feel sophisticated, minimal, premium and memorable.

### Design Inspiration

Combine the usability of Linear, the organization of Trello, and the visual warmth of a premium productivity journal.

Do not copy any existing platform's interface.

### Animations

Add subtle, purposeful animations:

- Smooth page transitions.
- Animated dashboard statistics.
- Hover effects on job cards.
- Smooth drag-and-drop interactions.
- Modal entrance and exit animations.
- Progress indicators.
- Interactive onboarding transitions.
- Subtle button feedback.

Animations must never compromise usability or performance.

Respect reduced-motion accessibility settings.

## 4. First-Time User Experience and Guided Onboarding

This is a high-priority feature.

When someone opens JobFitTracker for the first time, do not immediately show an empty dashboard without explanation.

Display an attractive welcome experience.

### Welcome Screen

Headline:

"Your next opportunity deserves a better plan."

Supporting text:

"Organize your applications, track every interview, and take control of your career journey."

Show:

- JobFitTracker branding.
- A beautiful notebook-inspired illustration or CSS-based decorative elements.
- A short explanation of the platform.
- A prominent "Let's Get Started" button.
- An option to explore with sample data.

### Interactive Guided Tour

After starting, introduce the main dashboard through a step-by-step walkthrough.

Explain these sections:

1. Dashboard – See your overall job search progress.
2. Job Board – Organize applications through different stages.
3. Add Job – Save new job opportunities.
4. Follow-ups – Track recruiters and upcoming follow-ups.
5. Analytics – Understand your application performance.
6. Resume Library – Keep track of the resumes used for applications.

Highlight the relevant interface elements during each step.

Include:

- Next and Previous controls.
- Skip Tour option.
- Step progress indicator.
- Finish Tour button.

Remember onboarding completion using local storage so returning users are not repeatedly interrupted.

Add an option in Settings to restart the guided tour.

### Sample Data Experience

Provide a "Try Demo Data" option.

Populate the dashboard with realistic fictional job applications so judges can immediately understand the product.

Clearly distinguish demo data from actual user data.

Provide a button to remove all demo data.

## 5. Application Layout and Navigation

Create a clean application shell with:

### Sidebar Navigation

- Dashboard
- My Applications
- Job Board
- Follow-ups
- Calendar
- Analytics
- Resume Library
- Settings

Include:

- JobFitTracker logo.
- Navigation icons.
- Active navigation indicators.
- Collapsible sidebar on desktop.
- Responsive mobile navigation.

### Header

Include:

- Current page title.
- Search functionality.
- Quick Add Job button.
- Notification indicator for upcoming follow-ups.
- Profile/avatar menu (local profile settings, no authentication).

## 6. Dashboard

Create an attractive, informative dashboard.

### Welcome Section

Display a personalized greeting:

"Good morning! Ready for your next opportunity?"

Add the current date and a short motivational career-related message.

### Statistics Cards

Display:

- Total Jobs Tracked
- Applications Submitted
- Interviews Scheduled
- Offers Received
- Rejected Applications
- Pending Follow-ups

Each statistic should be calculated dynamically from actual stored records.

### Visual Analytics

Add interactive charts for:

- Applications by status.
- Applications over time.
- Interview conversion rate.
- Application activity by week.
- Job search progress.

Use Recharts and ensure charts respond to screen size.

### Recent Activity

Display recent actions such as:

- New job added.
- Application status updated.
- Interview scheduled.
- Follow-up completed.
- Offer received.

### Upcoming Follow-ups

Show upcoming recruiter follow-ups and interview dates.

Allow users to open the relevant job directly.

Do not display fabricated analytics or hardcoded statistics.

## 7. Job Application Management

This is the central feature of the platform.

Each job record should support:

### Required Fields

- Company Name
- Job Title / Role
- Application Status
- Date Added

### Additional Fields

- Company Website
- Job Application URL
- LinkedIn Job URL
- Job Description
- Location
- Work Mode: Remote / Hybrid / On-site
- Employment Type: Full-time / Part-time / Contract / Internship
- Salary Range
- Currency
- Resume Used
- Recruiter Name
- Recruiter Email
- Recruiter LinkedIn Profile
- Date Applied
- Follow-up Date
- Interview Date
- Priority: Low / Medium / High
- Personal Notes
- Skills Required

Use appropriate dropdowns, date pickers, validation and text inputs.

### Add Job Experience

Provide a polished slide-over panel or modal.

Allow users to create a new job application without leaving the current page.

Include:

- Clear form sections.
- Required-field validation.
- Helpful placeholders.
- Save Job button.
- Cancel button.

Automatically set the date when a job is created, but allow editing.

### Job Management

Users must be able to:

- Add jobs.
- Edit jobs.
- Delete jobs with confirmation.
- View complete job details.
- Duplicate an existing job.
- Update application status.
- Search and filter applications.
- Sort jobs by date, priority and company.
- Open external job links safely.

## 8. Kanban Job Board

Create a beautiful, fully functional drag-and-drop Kanban board.

Use six columns:

1. Wishlist – Jobs saved for future applications.
2. Applied – Applications submitted.
3. Follow-up – Recruiter or HR follow-up required.
4. Interview – Interview process in progress.
5. Offer – Offers received.
6. Rejected – Applications rejected.

### Kanban Functionality

- Drag and drop cards between columns.
- Update status immediately after dropping.
- Persist status changes in IndexedDB.
- Display the number of jobs in each column.
- Scroll columns independently on desktop.
- Support touch-friendly interactions.
- Include accessible keyboard controls for drag-and-drop.
- Provide visual feedback while dragging.

### Job Cards

Each card should display:

- Company name.
- Job title.
- Company logo or initials fallback.
- Location.
- Resume used.
- Salary range when available.
- Application date.
- Days since application.
- Priority indicator.
- Follow-up date when available.
- External job link.

Clicking a card should open its detailed view.

Keep cards compact and visually organized.

## 9. Smart Job Fit Analyzer

Introduce a useful intelligent feature that differentiates JobFitTracker from a simple tracking application.

### Job Description Analysis

Allow users to paste a job description and compare it against their manually entered skills and experience profile.

Analyze:

- Required skills.
- Preferred skills.
- Relevant keywords.
- Missing skills.
- Matching skills.
- Experience requirements.
- Important qualifications.

### Job Fit Score

Display a transparent match score from 0–100.

Show:

- Matching skills.
- Missing skills.
- Relevant keywords.
- Suggestions for improving the match.

Explain how the score is calculated.

Important: In this local-first version, implement transparent keyword-based matching using browser-side logic. Do not falsely claim that an LLM or external AI model is analyzing the resume.

Keep the architecture ready for future AI integration.

## 10. Follow-up and Interview Management

Create a dedicated section for managing important job-search dates.

### Follow-up Management

Allow users to:

- Set recruiter follow-up dates.
- Mark follow-ups as completed.
- Add follow-up notes.
- View overdue follow-ups.
- See upcoming follow-ups.

### Interview Management

Store:

- Interview date and time.
- Company.
- Role.
- Interview round.
- Interview type.
- Meeting link.
- Interviewer details.
- Preparation notes.
- Interview outcome.

Display upcoming interviews in a calendar-style interface.

Clearly differentiate overdue, upcoming and completed activities.

## 11. Resume Library

Create a dedicated Resume Library.

Users should be able to:

- Add resume names.
- Upload PDF or DOCX files locally.
- Associate resumes with applications.
- View which resume was used for each job.
- Rename or delete resume entries.
- Track application performance by resume version.

Keep uploaded documents inside browser storage where practical. Handle storage limitations and file validation properly.

Never expose uploaded resumes publicly.

## 12. Search, Filters and Sorting

Implement a global job search.

Search by:

- Company.
- Job title.
- Location.
- Skills.
- Recruiter.
- Resume name.

Filters:

- Application status.
- Date applied.
- Priority.
- Work mode.
- Employment type.
- Salary range.

Sorting:

- Newest first.
- Oldest first.
- Company name.
- Highest priority.
- Upcoming follow-up.

Provide a clear-all-filters option.

## 13. Data Persistence and Backup

Use IndexedDB with the idb package.

Create a clean storage abstraction instead of directly accessing IndexedDB throughout UI components.

Suggested stores:

- jobs
- resumes
- activities
- settings

Requirements:

- Persist all changes immediately.
- Restore records after browser refresh.
- Handle database initialization safely.
- Handle missing or corrupted records gracefully.
- Use a versioned database schema.
- Handle browser storage errors with meaningful messages.

### Export

Allow users to export all application records and settings into a JSON backup file.

### Import

Allow users to restore data from a JSON file.

Validate imported data before modifying existing records.

Provide an option to merge or replace existing data.

Prevent accidental duplicate records.

### Important

Display a clear notice that local data belongs to the current browser and device.

Users should export backups before clearing browser data or switching devices.

## 14. Settings and Personalization

Include:

- User display name.
- Career title.
- Skills profile.
- Preferred job locations.
- Preferred work mode.
- Preferred salary range.
- Light / dark theme.
- Restart onboarding.
- Export data.
- Import data.
- Clear all data with confirmation.

Default to the warm notebook theme.

If dark mode is enabled, create an elegant dark-paper / ink theme rather than simply inverting colors.

## 15. Responsive Design

Desktop:

- Full sidebar.
- Multi-column Kanban board.
- Dashboard statistics and charts.
- Independent column scrolling.

Tablet:

- Collapsible sidebar.
- Horizontally scrollable Kanban board.
- Responsive statistics.

Mobile:

- Compact navigation.
- Single-column dashboard.
- Touch-friendly job cards.
- Horizontally scrollable Kanban columns or a convenient list view.
- Full-screen forms where appropriate.

Ensure there is no horizontal overflow outside intentionally scrollable areas.

## 16. Quality, Accessibility and Performance

The application must:

- Use reusable, maintainable components.
- Follow TypeScript best practices.
- Avoid unnecessary client-side rendering.
- Use Next.js server/client component boundaries correctly.
- Avoid hydration mismatches.
- Validate all forms.
- Provide loading and empty states.
- Handle errors gracefully.
- Support keyboard navigation.
- Have accessible labels and contrast.
- Use semantic HTML.
- Optimize images and assets.
- Avoid unnecessary dependencies.
- Never use fake buttons or non-functional controls.

Handle local dates correctly using the browser's local timezone. Do not rely on UTC date slicing for application dates or days-since calculations.

## 17. Suggested Project Structure

Organize the application cleanly:

- src/app/
- src/components/
- src/components/dashboard/
- src/components/jobs/
- src/components/kanban/
- src/components/onboarding/
- src/components/analytics/
- src/components/resumes/
- src/components/calendar/
- src/lib/
- src/lib/db/
- src/lib/utils/
- src/hooks/
- src/types/
- public/

Keep business logic separate from UI components.

## 18. Vercel Deployment Requirements

This project must be deployable from the existing GitHub repository.

Requirements:

- Maintain an independent package.json inside JobFitTracker.
- Ensure Next.js production build succeeds.
- Avoid dependencies on files outside the project directory.
- Do not require environment variables for the local-first version.
- Do not expose secrets.
- Provide a clear README with setup and deployment instructions.

Vercel configuration:

- Framework: Next.js.
- Root Directory: JobFitTracker.
- Build Command: npm run build.
- Output Directory: Next.js default.
- Install Command: npm install.

The hosted application must work without requiring a local development server.

## 19. Development Execution Instructions

Follow these phases:

Phase 1: Inspect the existing JobFitTracker directory and initialize the Next.js application if needed.

Phase 2: Establish the design system, notebook background, typography, navigation and responsive layout.

Phase 3: Build the onboarding experience and dashboard.

Phase 4: Implement job creation, editing, deletion and details.

Phase 5: Implement the drag-and-drop Kanban board.

Phase 6: Integrate IndexedDB and test persistence.

Phase 7: Implement analytics, follow-ups, calendar, resume library and job-fit analysis.

Phase 8: Implement import/export and settings.

Phase 9: Test all major workflows, responsive layouts and edge cases.

Phase 10: Run the production build, fix all errors and prepare for Vercel deployment.

### Critical Development Rules

- Do not stop after creating the dashboard UI.
- Do not use hardcoded statistics as if they were real data.
- Do not create decorative controls that do nothing.
- Do not leave major features as TODO placeholders.
- Do not overwrite unrelated files in the AITester repository.
- Do not sacrifice functionality for visual appearance.
- Use realistic fictional demo data only when explicitly enabled.
- Test persistence after refreshing the browser.
- Verify drag-and-drop, forms, filters and import/export.

## 20. Final Product Goal

JobFitTracker should feel like a product that could genuinely be launched publicly.

The final experience should communicate:

"Your career journey, organized one opportunity at a time."

Prioritize three things equally:

1. Exceptional visual design and memorable notebook-inspired branding.
2. Fully working functionality with reliable local data persistence.
3. A smooth, intuitive user experience that makes managing job applications effortless.

Build the complete application, not just a design concept.