# PRODUCT REQUIREMENTS DOCUMENT

## EXECUTIVE SUMMARY

**Product Vision:** A comprehensive management portal that enables managers to oversee support engineer operations, including attendance tracking with digital signatures, work hour monitoring, project assignments with payment and hours tracking, and client feedback management.

**Core Purpose:** Streamline the management of support engineers by providing a centralized system for tracking attendance, managing projects, monitoring work hours and payments, and collecting client feedback.

**Target Users:** 
- Managers/Administrators who oversee support engineer operations
- Support Engineers who need to log attendance and track their work

**Key Features:**
- Attendance tracking with digital signature capability - User-Generated Content
- Project assignment and management - User-Generated Content
- Work hours tracking per project - User-Generated Content
- Payment tracking per project - Financial Records
- Client feedback collection and management - Communication

**Complexity Assessment:** Simple
- **State Management:** Local (individual user data, no complex synchronization)
- **External Integrations:** 0 (reduces complexity)
- **Business Logic:** Simple (CRUD operations with basic calculations)
- **Data Synchronization:** None (no real-time collaboration requirements)

**MVP Success Metrics:**
- Managers can create and assign projects to engineers
- Engineers can sign in/out with digital signatures
- System accurately tracks work hours per project
- Managers can view all attendance records and project status
- Client feedback can be submitted and viewed

## 1. USERS & PERSONAS

**Primary Persona: Manager/Administrator**
- **Name:** Sarah Chen
- **Context:** Oversees a team of 10-15 support engineers across multiple client projects
- **Goals:** 
  - Monitor team attendance and work hours efficiently
  - Track project progress and associated costs
  - Ensure proper resource allocation across projects
  - Collect and review client feedback
- **Needs:** 
  - Quick overview of team attendance status
  - Easy project assignment and tracking
  - Clear visibility into hours worked and payments
  - Centralized feedback management

**Secondary Persona: Support Engineer**
- **Name:** Mike Rodriguez
- **Context:** Works on multiple client projects, needs to track time and attendance
- **Goals:**
  - Quick and easy attendance check-in/check-out
  - Clear view of assigned projects
  - Track own work hours
- **Needs:**
  - Simple digital signature for attendance
  - View assigned projects and requirements
  - Log work hours against specific projects

## 2. FUNCTIONAL REQUIREMENTS

### 2.1 User-Requested Features (All are Priority 0)

**FR-001: Attendance Tracking with Digital Signatures - COMPLETE VERSION**
- **Description:** Support engineers can check in and check out daily using a digital signature slate. System records timestamp, signature, and calculates total hours worked.
- **Entity Type:** User-Generated Content
- **User Benefit:** Provides verifiable attendance records and eliminates manual time tracking
- **Primary User:** Support Engineers (create), Managers (view/manage)
- **Lifecycle Operations:**
  - **Create:** Engineer signs in at start of day and signs out at end of day
  - **View:** Engineers can view their own attendance history; Managers can view all attendance records
  - **Edit:** Managers can edit attendance records to correct errors (with audit trail)
  - **Delete:** Managers can delete erroneous entries (with confirmation and audit trail)
  - **List/Search:** Filter attendance by engineer, date range, status (checked in/out)
  - **Additional:** Export attendance reports, bulk approval of attendance records
- **Acceptance Criteria:**
  - [ ] Given an engineer is logged in, when they access attendance, then they see a digital signature slate
  - [ ] Given an engineer signs in, when signature is captured, then system records timestamp and signature image
  - [ ] Given an engineer is checked in, when they sign out, then system calculates total hours worked
  - [ ] Given attendance records exist, when manager views them, then they see all engineer attendance with signatures
  - [ ] Given a manager needs to correct attendance, when they edit a record, then changes are saved with audit trail
  - [ ] Managers can search/filter attendance by engineer name, date range, or status
  - [ ] System prevents duplicate check-ins without check-out

**FR-002: Project Assignment and Management - COMPLETE VERSION**
- **Description:** Managers can create projects, assign them to support engineers, set expected hours and payment amounts, and track project status.
- **Entity Type:** User-Generated Content
- **User Benefit:** Centralizes project information and enables efficient resource allocation
- **Primary User:** Managers (create/manage), Engineers (view assigned projects)
- **Lifecycle Operations:**
  - **Create:** Manager creates new project with details (name, description, client, assigned engineers, budget, expected hours)
  - **View:** Managers see all projects; Engineers see only their assigned projects
  - **Edit:** Managers can update project details, reassign engineers, adjust budget/hours
  - **Delete:** Managers can delete projects (with confirmation; archives if hours logged)
  - **List/Search:** Filter projects by status, assigned engineer, client, date range
  - **Additional:** Archive completed projects, bulk assignment of engineers, project status updates (active/completed/on-hold)
- **Acceptance Criteria:**
  - [ ] Given a manager is logged in, when they create a project, then all required fields are captured
  - [ ] Given a project exists, when manager assigns engineers, then those engineers see the project in their dashboard
  - [ ] Given a project exists, when manager views it, then they see total hours logged vs expected hours
  - [ ] Given a project exists, when manager edits it, then changes are saved and reflected immediately
  - [ ] Given a project has logged hours, when manager attempts to delete, then system archives instead of hard delete
  - [ ] Managers can search/filter projects by multiple criteria
  - [ ] System shows project completion percentage based on hours logged

**FR-003: Work Hours Tracking per Project - COMPLETE VERSION**
- **Description:** Engineers log work hours against specific projects, with date, duration, and optional notes. System aggregates hours per project and per engineer.
- **Entity Type:** User-Generated Content
- **User Benefit:** Accurate tracking of time spent on each project for billing and resource management
- **Primary User:** Support Engineers (create), Managers (view/manage)
- **Lifecycle Operations:**
  - **Create:** Engineer logs hours worked on a specific project with date and duration
  - **View:** Engineers view their own logged hours; Managers view all hours across all projects
  - **Edit:** Engineers can edit their own recent entries (within 24 hours); Managers can edit any entry
  - **Delete:** Engineers can delete their own recent entries; Managers can delete any entry (with confirmation)
  - **List/Search:** Filter hours by project, engineer, date range
  - **Additional:** Export time reports, bulk entry for multiple days, automatic calculation of totals
- **Acceptance Criteria:**
  - [ ] Given an engineer is assigned to a project, when they log hours, then entry is saved with timestamp
  - [ ] Given hours are logged, when viewing project details, then total hours are calculated and displayed
  - [ ] Given an engineer logs hours, when they view their entries, then they see all their logged time
  - [ ] Given a manager views a project, when checking hours, then they see breakdown by engineer
  - [ ] Given an engineer needs to correct hours, when they edit within 24 hours, then changes are allowed
  - [ ] System prevents logging hours on unassigned projects
  - [ ] System shows daily, weekly, and monthly hour summaries

**FR-004: Payment Tracking per Project - COMPLETE VERSION**
- **Description:** System tracks payment amounts associated with each project, including budget, payments made, and remaining balance. Links payment records to projects.
- **Entity Type:** Financial Records
- **User Benefit:** Maintains financial oversight of project costs and engineer compensation
- **Primary User:** Managers (create/view), Engineers (view own payment info)
- **Lifecycle Operations:**
  - **Create:** Manager records payment information for projects (budget, rate, payment schedule)
  - **View:** Managers view all payment records; Engineers view payments related to their projects
  - **Edit:** Not allowed - financial records are immutable for audit compliance
  - **Delete:** Not allowed - financial records must be preserved for audit trail
  - **List/Search:** Filter payments by project, date range, payment status
  - **Additional:** Export payment reports, payment history with audit trail, payment status tracking (pending/paid/overdue)
- **Acceptance Criteria:**
  - [ ] Given a manager creates a project, when they set payment details, then budget and rates are recorded
  - [ ] Given payment records exist, when manager views them, then they see complete payment history
  - [ ] Given a project has payments, when viewing project details, then payment summary is displayed
  - [ ] Given payment records exist, when attempting to edit, then system prevents modification (shows view-only)
  - [ ] Given payment records exist, when attempting to delete, then system prevents deletion with explanation
  - [ ] Managers can search/filter payments by project and status
  - [ ] System calculates total paid vs budget for each project

**FR-005: Client Feedback Collection and Management - COMPLETE VERSION**
- **Description:** System collects client feedback for projects and engineers, stores feedback with ratings and comments, and allows managers to review and respond.
- **Entity Type:** Communication
- **User Benefit:** Captures client satisfaction data and enables quality improvement
- **Primary User:** Managers (view/manage), Clients (submit via simple form)
- **Lifecycle Operations:**
  - **Create:** Feedback submitted via simple form (project, engineer, rating, comments)
  - **View:** Managers view all feedback; Engineers view feedback about themselves
  - **Edit:** Managers can add responses to feedback; original feedback preserved
  - **Delete:** Not allowed - feedback history must be preserved
  - **List/Search:** Filter feedback by project, engineer, rating, date range
  - **Additional:** Archive old feedback, feedback summary reports, average rating calculations
- **Acceptance Criteria:**
  - [ ] Given a feedback form is accessed, when client submits feedback, then it's recorded with timestamp
  - [ ] Given feedback exists, when manager views it, then they see all feedback with ratings and comments
  - [ ] Given feedback exists, when manager responds, then response is added while preserving original
  - [ ] Given feedback exists, when attempting to delete, then system prevents deletion
  - [ ] Given an engineer views feedback, when accessing their profile, then they see feedback about their work
  - [ ] Managers can search/filter feedback by multiple criteria
  - [ ] System calculates average ratings per engineer and per project

### 2.2 Essential Market Features

**FR-006: User Authentication and Role Management**
- **Description:** Secure login system with role-based access control for Managers and Support Engineers
- **Entity Type:** Configuration/System
- **User Benefit:** Protects sensitive data and ensures appropriate access levels
- **Primary User:** All personas
- **Lifecycle Operations:**
  - **Create:** Admin creates user accounts with assigned roles
  - **View:** Users view their own profile; Admins view all user accounts
  - **Edit:** Users update their own profile; Admins update any user account and roles
  - **Delete:** Admin can deactivate accounts (soft delete with data preservation)
  - **Additional:** Password reset, session management, role switching for admins
- **Acceptance Criteria:**
  - [ ] Given valid credentials, when user logs in, then access is granted based on role
  - [ ] Given invalid credentials, when user attempts login, then access is denied with clear error
  - [ ] Given a user role, when accessing features, then only authorized features are available
  - [ ] Users can reset forgotten passwords via email
  - [ ] Admins can create, edit, and deactivate user accounts
  - [ ] System maintains session security with automatic timeout

## 3. USER WORKFLOWS

### 3.1 Primary Workflow: Daily Engineer Attendance and Work Logging

**Trigger:** Engineer starts their workday
**Outcome:** Attendance recorded with digital signature and work hours logged to projects

**Steps:**
1. Engineer logs into the portal
2. System displays dashboard with "Sign In" button prominently
3. Engineer clicks "Sign In" button
4. System presents digital signature slate
5. Engineer signs on the slate using mouse/touch
6. System captures signature and timestamp, records check-in
7. Engineer sees confirmation: "Checked in at [time]"
8. Engineer navigates to "My Projects" section
9. System displays list of assigned projects
10. Engineer selects a project to log hours
11. System shows time entry form for selected project
12. Engineer enters hours worked and optional notes
13. System validates and saves time entry
14. Engineer receives confirmation of logged hours
15. At end of day, engineer clicks "Sign Out" button
16. System presents signature slate again
17. Engineer signs out
18. System calculates total hours worked, records check-out with signature
19. Engineer sees summary: "Checked out at [time], Total hours: [X]"

**Alternative Paths:**
- If engineer forgets to sign out, manager can manually close attendance record
- If engineer needs to correct logged hours, they can edit within 24 hours
- If signature capture fails, system allows retry

### 3.2 Entity Management Workflows

**Attendance Record Management Workflow**

**Create Attendance Record:**
1. Engineer navigates to Attendance section
2. Engineer clicks "Sign In" button
3. System displays digital signature slate (canvas)
4. Engineer draws signature using mouse/touch
5. Engineer clicks "Submit" button
6. System captures signature image and current timestamp
7. System creates attendance record with status "Checked In"
8. System displays confirmation message with check-in time

**Sign Out (Complete Attendance Record):**
1. Engineer clicks "Sign Out" button (visible when checked in)
2. System displays signature slate again
3. Engineer signs out
4. System captures signature and timestamp
5. System calculates duration between check-in and check-out
6. System updates attendance record with check-out time and total hours
7. System displays summary of work session

**View Attendance Records:**
1. User navigates to Attendance section
2. System displays list of attendance records
3. Engineers see only their own records; Managers see all records
4. Each record shows: Date, Check-in time, Check-out time, Total hours, Signatures
5. User can click on a record to view full details including signature images

**Edit Attendance Record (Manager only):**
1. Manager locates attendance record to edit
2. Manager clicks edit option
3. System displays editable form with current values
4. Manager modifies check-in/check-out times or notes
5. Manager saves changes
6. System records edit in audit trail (who, when, what changed)
7. System confirms update

**Delete Attendance Record (Manager only):**
1. Manager locates erroneous attendance record
2. Manager clicks delete option
3. System displays confirmation dialog: "Are you sure you want to delete this attendance record?"
4. Manager confirms deletion
5. System removes record and logs deletion in audit trail
6. System confirms deletion

**Search/Filter Attendance Records:**
1. User navigates to Attendance list view
2. User applies filters: Engineer name, Date range, Status (Checked in/Checked out)
3. System displays filtered results
4. User can sort results by date, engineer name, or total hours
5. User can export filtered results to CSV

**Project Management Workflow**

**Create Project:**
1. Manager navigates to Projects section
2. Manager clicks "Create New Project" button
3. System displays project creation form
4. Manager fills in required information:
   - Project name
   - Client name
   - Description
   - Expected hours
   - Budget amount
   - Payment rate
5. Manager selects engineers to assign from dropdown
6. Manager clicks "Create Project" button
7. System validates all required fields
8. System creates project and notifies assigned engineers
9. System displays confirmation and redirects to project details

**View Projects:**
1. User navigates to Projects section
2. System displays project list based on user role:
   - Managers see all projects
   - Engineers see only assigned projects
3. Each project card shows: Name, Client, Assigned engineers, Hours logged/Expected, Status
4. User clicks on a project to view full details
5. System displays complete project information including:
   - All project details
   - List of assigned engineers
   - Total hours logged vs expected
   - Payment information (managers only)
   - Recent activity/time entries

**Edit Project:**
1. Manager locates project to edit
2. Manager clicks "Edit Project" button
3. System displays editable form with current values
4. Manager modifies project details (name, description, budget, hours, assignments)
5. Manager saves changes
6. System validates changes
7. System updates project and notifies affected engineers if assignments changed
8. System confirms update

**Delete/Archive Project:**
1. Manager locates project to delete
2. Manager clicks "Delete Project" button
3. System checks if any hours have been logged to project
4. If hours exist:
   - System displays message: "This project has logged hours and will be archived instead of deleted"
   - Manager confirms archiving
   - System marks project as archived (still viewable but not active)
5. If no hours exist:
   - System displays confirmation: "Are you sure you want to delete this project?"
   - Manager confirms deletion
   - System removes project
6. System confirms action taken

**Search/Filter Projects:**
1. User navigates to Projects list view
2. User applies filters: Status (Active/Completed/Archived), Assigned engineer, Client, Date range
3. System displays filtered results
4. User can sort by: Name, Client, Hours logged, Budget, Status
5. User can view project completion percentage (hours logged / expected hours)

**Work Hours Tracking Workflow**

**Log Work Hours:**
1. Engineer navigates to "Log Hours" section or selects project from dashboard
2. System displays list of assigned projects
3. Engineer selects project to log hours for
4. System displays time entry form with:
   - Project name (pre-filled)
   - Date picker (defaults to today)
   - Hours worked input field
   - Optional notes/description field
5. Engineer enters hours worked (e.g., 4.5)
6. Engineer optionally adds notes about work performed
7. Engineer clicks "Log Hours" button
8. System validates entry (hours > 0, date not in future, project is assigned)
9. System saves time entry with timestamp
10. System updates project's total hours
11. System displays confirmation: "4.5 hours logged to [Project Name]"

**View Logged Hours:**
1. User navigates to "Time Tracking" section
2. System displays time entries based on role:
   - Engineers see their own entries
   - Managers see all entries across all projects
3. Entries show: Date, Project, Engineer, Hours, Notes
4. User can view daily, weekly, or monthly summaries
5. User can click on an entry to view full details

**Edit Logged Hours:**
1. Engineer locates recent time entry (within 24 hours)
2. Engineer clicks "Edit" button
3. System displays editable form with current values
4. Engineer modifies hours or notes
5. Engineer saves changes
6. System validates changes
7. System updates entry and recalculates project totals
8. System confirms update
9. If entry is older than 24 hours:
   - System displays message: "Only managers can edit entries older than 24 hours"
   - Engineer can request manager to make changes

**Delete Logged Hours:**
1. User locates time entry to delete
2. User clicks "Delete" button
3. System displays confirmation: "Are you sure you want to delete this time entry?"
4. User confirms deletion
5. System removes entry and recalculates project totals
6. System confirms deletion
7. Engineers can only delete their own recent entries; Managers can delete any entry

**Search/Filter Work Hours:**
1. User navigates to Time Tracking list view
2. User applies filters: Project, Engineer, Date range
3. System displays filtered results
4. User can view aggregated totals:
   - Total hours per project
   - Total hours per engineer
   - Total hours per day/week/month
5. User can export filtered results to CSV

**Payment Tracking Workflow**

**Create Payment Record:**
1. Manager creates or edits a project
2. Manager enters payment information:
   - Total budget
   - Hourly rate or fixed amount
   - Payment schedule (if applicable)
3. Manager saves project
4. System creates immutable payment record linked to project
5. System displays payment information in project details

**View Payment Records:**
1. Manager navigates to "Payments" section or views project details
2. System displays payment information:
   - Project budget
   - Total hours logged × rate = amount due
   - Payment status (Pending/Paid)
   - Payment history
3. Engineers can view payment info for their assigned projects (limited view)
4. Manager can see complete financial overview across all projects

**Payment Record Immutability (Edit/Delete Not Allowed):**
1. User attempts to edit payment record
2. System displays view-only mode with message: "Payment records cannot be edited for audit compliance. Create a new project or contact administrator."
3. User attempts to delete payment record
4. System prevents deletion with message: "Payment records cannot be deleted. They are preserved for financial audit trail."

**Search/Filter Payments:**
1. Manager navigates to Payments list view
2. Manager applies filters: Project, Date range, Payment status
3. System displays filtered results showing:
   - Project name
   - Budget vs actual cost (hours × rate)
   - Payment status
   - Variance (over/under budget)
4. Manager can export payment reports to CSV
5. System calculates totals: Total budget, Total paid, Total pending

**Client Feedback Management Workflow**

**Submit Feedback (Simple Form):**
1. Client accesses feedback form via shared link (no login required for MVP)
2. System displays simple feedback form with fields:
   - Project selection (dropdown)
   - Engineer selection (dropdown, optional)
   - Rating (1-5 stars)
   - Comments (text area)
   - Client name (optional)
3. Client fills in feedback
4. Client clicks "Submit Feedback" button
5. System validates required fields (project, rating)
6. System saves feedback with timestamp
7. System displays thank you message: "Thank you for your feedback!"

**View Feedback:**
1. User navigates to "Feedback" section
2. System displays feedback based on role:
   - Managers see all feedback
   - Engineers see feedback about themselves
3. Each feedback entry shows: Date, Project, Engineer, Rating, Comments, Manager response (if any)
4. User can click on feedback to view full details

**Respond to Feedback (Manager only):**
1. Manager locates feedback to respond to
2. Manager clicks "Add Response" button
3. System displays response text area below original feedback
4. Manager types response
5. Manager clicks "Submit Response" button
6. System saves response with timestamp
7. System preserves original feedback (immutable)
8. System displays updated feedback with manager response
9. System can optionally notify engineer of manager response

**Feedback Immutability (Edit/Delete Not Allowed):**
1. User attempts to edit original feedback
2. System prevents editing with message: "Original feedback cannot be edited. Managers can add responses."
3. User attempts to delete feedback
4. System prevents deletion with message: "Feedback history must be preserved and cannot be deleted."

**Search/Filter Feedback:**
1. User navigates to Feedback list view
2. User applies filters: Project, Engineer, Rating (1-5 stars), Date range
3. System displays filtered results
4. User can view average ratings:
   - Per engineer
   - Per project
   - Overall average
5. User can sort by: Date, Rating, Project, Engineer
6. Manager can export feedback reports

## 4. BUSINESS RULES

### Entity Lifecycle Rules

**Attendance Records:**
- **Who can create:** Support Engineers (for themselves only)
- **Who can view:** Engineers (own records), Managers (all records)
- **Who can edit:** Managers only (with audit trail)
- **Who can delete:** Managers only (with confirmation and audit trail)
- **What happens on deletion:** Hard delete with audit log entry
- **Related data handling:** Deletion does not affect work hours or projects

**Projects:**
- **Who can create:** Managers only
- **Who can view:** Managers (all projects), Engineers (assigned projects only)
- **Who can edit:** Managers only
- **Who can delete:** Managers only; if hours logged, archive instead of delete
- **What happens on deletion:** Archive if hours exist, hard delete if no hours logged
- **Related data handling:** Archiving preserves all related time entries and payment records

**Work Hours Entries:**
- **Who can create:** Support Engineers (for assigned projects only)
- **Who can view:** Engineers (own entries), Managers (all entries)
- **Who can edit:** Engineers (own entries within 24 hours), Managers (any entry)
- **Who can delete:** Engineers (own recent entries), Managers (any entry with confirmation)
- **What happens on deletion:** Hard delete with recalculation of project totals
- **Related data handling:** Deletion updates project hour totals

**Payment Records:**
- **Who can create:** Managers (when creating/editing projects)
- **Who can view:** Managers (full details), Engineers (limited view for assigned projects)
- **Who can edit:** No one - immutable for audit compliance
- **Who can delete:** No one - must be preserved for audit trail
- **What happens on deletion:** Not allowed
- **Related data handling:** Linked to projects; preserved even if project archived

**Client Feedback:**
- **Who can create:** Anyone via feedback form (clients)
- **Who can view:** Managers (all feedback), Engineers (feedback about themselves)
- **Who can edit:** Managers can add responses only; original feedback immutable
- **Who can delete:** No one - feedback history must be preserved
- **What happens on deletion:** Not allowed
- **Related data handling:** Linked to projects and engineers; preserved permanently

**User Accounts:**
- **Who can create:** Managers/Admins only
- **Who can view:** Users (own profile), Managers (all users)
- **Who can edit:** Users (own profile), Managers (any user account and roles)
- **Who can delete:** Managers can deactivate (soft delete)
- **What happens on deletion:** Soft delete - account deactivated but data preserved
- **Related data handling:** All related records (attendance, hours, projects) preserved

### Access Control

**Manager/Admin Role:**
- Full access to all features
- Can create, view, edit, and manage all entities (except immutable financial records)
- Can view all attendance records, projects, work hours, payments, and feedback
- Can assign projects to engineers
- Can edit attendance records and work hours for any engineer
- Can respond to client feedback
- Can create and manage user accounts

**Support Engineer Role:**
- Can sign in/out with digital signature
- Can view only assigned projects
- Can log work hours only on assigned projects
- Can view own attendance history and logged hours
- Can view feedback about themselves
- Can edit own profile
- Cannot create projects or assign work
- Cannot view other engineers' data
- Cannot access payment details (except limited view of own project budgets)
- Cannot edit or delete feedback

**Client (External, No Login for MVP):**
- Can submit feedback via public form
- No access to portal features
- No login required for feedback submission

### Data Rules

**Attendance Records:**
- Required fields: Engineer ID, Check-in timestamp, Signature image
- Check-out timestamp and signature required to complete record
- Cannot have multiple active check-ins for same engineer
- Total hours calculated automatically: Check-out time - Check-in time
- Signature must be captured as image data
- Date cannot be in the future

**Projects:**
- Required fields: Name, Client name, Expected hours, Budget
- At least one engineer must be assigned
- Expected hours must be > 0
- Budget must be > 0
- Status: Active, Completed, On-Hold, Archived
- Project completion percentage = (Hours logged / Expected hours) × 100

**Work Hours Entries:**
- Required fields: Engineer ID, Project ID, Date, Hours worked
- Hours must be > 0 and ≤ 24
- Date cannot be in the future
- Engineer must be assigned to the project
- Notes are optional but recommended
- Timestamp recorded automatically when entry created

**Payment Records:**
- Required fields: Project ID, Budget amount
- Budget must be > 0
- Hourly rate or fixed amount must be specified
- Payment status: Pending, Paid, Overdue
- Amount due calculated as: Hours logged × Hourly rate (or fixed amount)
- Variance = Budget - Amount due
- All payment records are immutable once created

**Client Feedback:**
- Required fields: Project ID, Rating (1-5)
- Engineer ID optional (can be general project feedback)
- Comments optional but encouraged
- Rating must be integer between 1 and 5
- Timestamp recorded automatically
- Manager response optional, added separately
- Original feedback cannot be modified once submitted

**User Accounts:**
- Required fields: Email (unique), Name, Role (Manager/Engineer)
- Email must be valid format and unique in system
- Password must meet minimum security requirements
- Role determines access permissions
- Account status: Active, Inactive
- Last login timestamp tracked

### Process Rules

**Attendance Workflow:**
- Engineer must sign in before signing out
- Cannot sign in if already checked in
- Cannot sign out if not checked in
- System calculates work hours automatically on sign out
- Managers can manually close incomplete attendance records
- Attendance records older than 24 hours can only be edited by managers

**Project Assignment:**
- Only managers can create and assign projects
- Engineers automatically notified when assigned to new project
- Engineers can only log hours to assigned projects
- Project status changes to "Completed" when hours logged ≥ expected hours (manager can override)
- Archived projects remain viewable but cannot have new hours logged

**Work Hours Logging:**
- Engineers can only log hours for current or past dates (not future)
- Hours logged automatically update project totals
- Engineers can edit own entries within 24 hours
- After 24 hours, only managers can edit entries
- System prevents logging hours to unassigned projects
- System warns if daily hours exceed 12 (but allows submission)

**Payment Tracking:**
- Payment records created automatically when project budget set
- Amount due calculated automatically based on hours logged
- Payment status updated manually by managers
- System alerts when project exceeds budget (hours × rate > budget)
- Payment records cannot be modified or deleted (audit compliance)

**Feedback Collection:**
- Feedback can be submitted anytime via public form
- No authentication required for feedback submission (MVP)
- Managers notified of new feedback
- Engineers notified when feedback mentions them
- Manager responses added as separate entries (original preserved)
- Average ratings calculated automatically per engineer and per project

**Automation Triggers:**
- Send notification to engineers when assigned to new project
- Send notification to managers when new feedback submitted
- Alert managers when project hours exceed expected hours
- Alert managers when project cost exceeds budget
- Calculate and update project completion percentages daily
- Generate weekly summary reports for managers

## 5. DATA REQUIREMENTS

### Core Entities

**User**
- **Type:** System/Configuration
- **Attributes:** 
  - user_id (identifier)
  - email (unique)
  - password_hash
  - name
  - role (Manager/Engineer)
  - status (Active/Inactive)
  - created_date
  - last_modified_date
  - last_login_date
- **Relationships:** 
  - Has many AttendanceRecords
  - Has many WorkHoursEntries
  - Assigned to many Projects (Engineers)
  - Creates many Projects (Managers)
- **Lifecycle:** Full CRUD with account deactivation (soft delete)
- **Retention:** Soft delete preserves all user data and relationships

**AttendanceRecord**
- **Type:** User-Generated Content
- **Attributes:**
  - attendance_id (identifier)
  - engineer_id (foreign key to User)
  - date
  - check_in_time
  - check_in_signature (image data)
  - check_out_time
  - check_out_signature (image data)
  - total_hours (calculated)
  - status (Checked In/Checked Out)
  - notes
  - created_date
  - last_modified_date
  - modified_by (for audit trail)
- **Relationships:**
  - Belongs to User (Engineer)
- **Lifecycle:** Full CRUD with audit trail for edits/deletes
- **Retention:** Hard delete allowed by managers with audit log

**Project**
- **Type:** User-Generated Content
- **Attributes:**
  - project_id (identifier)
  - name
  - client_name
  - description
  - expected_hours
  - budget
  - hourly_rate
  - status (Active/Completed/On-Hold/Archived)
  - created_by (foreign key to User - Manager)
  - created_date
  - last_modified_date
  - completion_percentage (calculated)
- **Relationships:**
  - Created by User (Manager)
  - Has many assigned Users (Engineers) - many-to-many
  - Has many WorkHoursEntries
  - Has many PaymentRecords
  - Has many FeedbackEntries
- **Lifecycle:** Full CRUD; archives instead of delete if hours logged
- **Retention:** Archive preserves all data and relationships

**ProjectAssignment** (Junction table)
- **Type:** System/Configuration
- **Attributes:**
  - assignment_id (identifier)
  - project_id (foreign key)
  - engineer_id (foreign key)
  - assigned_date
  - assigned_by (foreign key to Manager)
- **Relationships:**
  - Links Project to User (Engineer)
- **Lifecycle:** Create and delete only
- **Retention:** Preserved even if project archived

**WorkHoursEntry**
- **Type:** User-Generated Content
- **Attributes:**
  - entry_id (identifier)
  - project_id (foreign key)
  - engineer_id (foreign key)
  - date
  - hours_worked
  - notes
  - created_date
  - last_modified_date
  - modified_by (for audit trail)
- **Relationships:**
  - Belongs to Project
  - Belongs to User (Engineer)
- **Lifecycle:** Full CRUD with time restrictions (engineers: 24 hours)
- **Retention:** Hard delete allowed with recalculation of project totals

**PaymentRecord**
- **Type:** Financial Records
- **Attributes:**
  - payment_id (identifier)
  - project_id (foreign key)
  - budget_amount
  - hourly_rate
  - total_hours_logged (calculated from WorkHoursEntries)
  - amount_due (calculated: hours × rate)
  - payment_status (Pending/Paid/Overdue)
  - variance (calculated: budget - amount_due)
  - created_date
  - status_updated_date
- **Relationships:**
  - Belongs to Project
- **Lifecycle:** Create and view only - immutable for audit compliance
- **Retention:** Permanent - cannot be deleted

**FeedbackEntry**
- **Type:** Communication
- **Attributes:**
  - feedback_id (identifier)
  - project_id (foreign key)
  - engineer_id (foreign key, optional)
  - client_name (optional)
  - rating (1-5)
  - comments
  - manager_response
  - response_date
  - responded_by (foreign key to Manager)
  - created_date
- **Relationships:**
  - Belongs to Project
  - Optionally belongs to User (Engineer)
  - Response by User (Manager)
- **Lifecycle:** Create and view; managers can add responses; original immutable
- **Retention:** Permanent - cannot be deleted or edited

### Calculated/Derived Data

**Project Metrics:**
- Total hours logged (sum of WorkHoursEntries for project)
- Completion percentage (total hours / expected hours × 100)
- Amount due (total hours × hourly rate)
- Budget variance (budget - amount due)
- Average feedback rating (average of all ratings for project)

**Engineer Metrics:**
- Total hours worked (sum of all WorkHoursEntries for engineer)
- Hours per project (sum of WorkHoursEntries grouped by project)
- Average feedback rating (average of all ratings for engineer)
- Attendance rate (days checked in / total work days)

**System-wide Metrics:**
- Total active projects
- Total engineers
- Total hours logged across all projects
- Total budget across all projects
- Average project completion rate
- Overall average feedback rating

## 6. INTEGRATION REQUIREMENTS

### External Systems

**Email Service (Future - Deferred for MVP)**
- **Purpose:** Send notifications to users
- **Data Exchange:** User email, notification content
- **Frequency:** Real-time when events occur (project assignment, new feedback, etc.)
- **MVP Status:** Deferred - use in-app notifications only for MVP

**Digital Signature Library**
- **Purpose:** Capture and store digital signatures
- **Data Exchange:** Signature image data (canvas drawing)
- **Frequency:** On-demand when engineer signs in/out
- **MVP Status:** Use HTML5 Canvas for signature capture (no external service needed)

**Export/Reporting**
- **Purpose:** Generate CSV exports of data
- **Data Exchange:** Attendance records, work hours, payments, feedback
- **Frequency:** On-demand when user requests export
- **MVP Status:** Client-side CSV generation (no external service needed)

## 7. FUNCTIONAL VIEWS/AREAS

### Primary Views

**Dashboard (Landing Page after Login)**
- **For Engineers:**
  - Prominent "Sign In" / "Sign Out" button with current status
  - List of assigned projects with quick "Log Hours" action
  - Summary of today's logged hours
  - Recent feedback about their work
- **For Managers:**
  - Overview cards: Total active projects, Total engineers, Today's attendance count
  - Quick stats: Total hours logged this week, Projects nearing completion
  - Recent feedback notifications
  - Quick actions: Create Project, View All Attendance

**Attendance View**
- **List View:** Table of attendance records with filters
  - Columns: Date, Engineer Name, Check-in Time, Check-out Time, Total Hours, Status
  - Filters: Engineer, Date range, Status
  - Actions: View details, Edit (managers), Delete (managers), Export
- **Detail View:** Individual attendance record
  - Shows both check-in and check-out signatures
  - Full timestamp details
  - Edit history (if modified by manager)
- **Sign In/Out Modal:** 
  - Digital signature canvas
  - Current date/time display
  - Submit button

**Projects View**
- **List View:** Grid or table of projects
  - Shows: Project name, Client, Assigned engineers, Hours logged/Expected, Status, Completion %
  - Filters: Status, Assigned engineer, Client, Date range
  - Actions: View details, Edit (managers), Create new (managers)
- **Detail View:** Complete project information
  - Project details section
  - Assigned engineers list
  - Work hours breakdown by engineer
  - Payment information (managers only)
  - Related feedback
  - Activity timeline
- **Create/Edit Form:**
  - Project information fields
  - Engineer assignment multi-select
  - Budget and hours inputs
  - Save/Cancel buttons

**Time Tracking View**
- **Log Hours Form:**
  - Project selector (dropdown of assigned projects)
  - Date picker
  - Hours input
  - Notes text area
  - Submit button
- **List View:** Table of work hours entries
  - Columns: Date, Project, Engineer, Hours, Notes
  - Filters: Project, Engineer, Date range
  - Actions: View, Edit (with restrictions), Delete (with restrictions), Export
  - Summary totals: Daily, Weekly, Monthly
- **Summary View:**
  - Hours breakdown by project
  - Hours breakdown by engineer
  - Visual charts/graphs (simple bar charts)

**Payments View (Managers Only)**
- **List View:** Table of payment records by project
  - Columns: Project, Budget, Hours Logged, Amount Due, Variance, Status
  - Filters: Project, Payment status, Date range
  - Visual indicators: Over budget (red), Under budget (green), On track (yellow)
  - Actions: View details, Export report
- **Detail View:** Payment breakdown for specific project
  - Budget vs actual comparison
  - Payment history
  - Related work hours entries
  - Status update option (Pending → Paid)

**Feedback View**
- **Submission Form (Public - No Login):**
  - Project dropdown
  - Engineer dropdown (optional)
  - Star rating selector (1-5)
  - Comments text area
  - Client name (optional)
  - Submit button
- **List View:** Table of feedback entries
  - Columns: Date, Project, Engineer, Rating, Comments snippet, Manager Response
  - Filters: Project, Engineer, Rating, Date range
  - Actions: View details, Add response (managers)
- **Detail View:** Full feedback entry
  - All feedback details
  - Manager response section (if exists)
  - Add response form (managers only)
- **Summary View:**
  - Average ratings per engineer
  - Average ratings per project
  - Overall average rating
  - Recent feedback highlights

**User Management View (Managers Only)**
- **List View:** Table of user accounts
  - Columns: Name, Email, Role, Status, Last Login
  - Filters: Role, Status
  - Actions: View, Edit, Create new, Deactivate
- **Create/Edit Form:**
  - User information fields
  - Role selector
  - Status toggle
  - Save/Cancel buttons
- **Profile View (All Users):**
  - User's own information
  - Edit profile option
  - Change password option

### Modal/Overlay Needs

**Digital Signature Modal:**
- Canvas for signature drawing
- Clear button to restart signature
- Submit button
- Cancel button
- Displayed for check-in and check-out

**Confirmation Dialogs:**
- Delete attendance record confirmation
- Delete project confirmation (with archive warning if hours exist)
- Delete work hours entry confirmation
- Deactivate user account confirmation
- Sign out confirmation (optional)

**Quick Actions Modals:**
- Quick log hours (from dashboard)
- Quick add response to feedback
- Quick project assignment

**Notification Toasts:**
- Success messages (e.g., "Hours logged successfully")
- Error messages (e.g., "Cannot log hours to unassigned project")
- Warning messages (e.g., "Daily hours exceed 12")
- Info messages (e.g., "New feedback received")

### Navigation Structure

**Persistent Navigation (Sidebar or Top Nav):**
- Dashboard (home icon)
- Attendance (for engineers: "My Attendance", for managers: "All Attendance")
- Projects (for engineers: "My Projects", for managers: "All Projects")
- Time Tracking (for engineers: "Log Hours", for managers: "All Hours")
- Payments (managers only)
- Feedback (for engineers: "My Feedback", for managers: "All Feedback")
- Users (managers only)
- Profile (user icon dropdown)
- Logout

**Default Landing:**
- After login, all users land on Dashboard
- Dashboard shows role-appropriate information and quick actions

**Entity Management Navigation:**
- List views have "Create New" button (where applicable)
- List items clickable to view details
- Detail views have "Edit" button (where applicable)
- Breadcrumb navigation: List → Detail → Edit
- "Back to List" button on detail and edit views

**Quick Access:**
- Dashboard widgets link directly to relevant views
- Notification badges on nav items (e.g., new feedback count)
- Search bar for quick project/engineer lookup (managers)

## 8. MVP SCOPE & CONSTRAINTS

### 8.1 MVP Success Definition

- Managers can create projects and assign engineers successfully
- Engineers can sign in/out daily with digital signatures
- Engineers can log work hours to assigned projects
- System accurately calculates and displays total hours per project
- Managers can view all attendance records with signatures
- Managers can view work hours breakdown by project and engineer
- Payment tracking displays budget vs actual costs
- Client feedback can be submitted via simple form
- Managers can view and respond to feedback
- All entity lifecycles work as specified (CRUD operations)
- System handles 20-30 concurrent users without performance issues
- Basic role-based access control functions correctly

### 8.2 Technical Constraints for MVP

**Expected Concurrent Users:** 20-30 users (small to medium team)

**Data Volume Limits:**
- Up to 50 projects active at once
- Up to 30 engineers
- Up to 500 attendance records per month
- Up to 1000 work hours entries per month
- Up to 100 feedback entries per month

**Performance:**
- Page load times under 3 seconds
- Signature capture responsive (no lag)
- List views load within 2 seconds
- Search/filter results return within 1 second
- Good enough for MVP, not optimized for scale

**Browser Support:**
- Modern browsers only (Chrome, Firefox, Safari, Edge - latest 2 versions)
- Mobile responsive design (works on tablets and phones)
- HTML5 Canvas support required for signatures

**Data Storage:**
- Local browser storage for temporary data (e.g., draft time entries)
- All persistent data stored in backend database
- Signature images stored as base64 or image files

### 8.3 Explicitly Excluded from MVP

**Advanced Features Deferred:**
- Email notifications (use in-app notifications only)
- Advanced reporting and analytics dashboards
- Bulk operations (e.g., bulk time entry, bulk project creation)
- Calendar integration for attendance
- Mobile native apps (web responsive only)
- Offline mode
- Real-time collaboration features
- Advanced search with multiple criteria combinations
- Custom fields for projects or feedback
- Integration with external time tracking tools
- Integration with accounting software
- Automated payment processing
- Multi-language support
- Dark mode / theme customization
- Advanced user permissions (only Manager and Engineer roles)
- Audit log viewer (audit logs exist but no UI to view them)
- Data export in formats other than CSV
- Scheduled reports
- Biometric authentication for signatures
- Video/photo attachments to feedback
- Chat/messaging between managers and engineers
- Project templates
- Time tracking reminders/notifications
- Geolocation tracking for attendance
- Integration with HR systems

**Why These Are Deferred:**
- **Email notifications:** Adds external dependency; in-app notifications sufficient for MVP validation
- **Advanced reporting:** Secondary value; basic views and exports sufficient for initial use
- **Bulk operations:** Nice-to-have efficiency feature; not essential for core workflow
- **Calendar integration:** Adds complexity; manual date selection works for MVP
- **Mobile native apps:** Web responsive design provides good mobile experience without app store complexity
- **Offline mode:** Adds significant technical complexity; online-only acceptable for MVP
- **Real-time collaboration:** Not part of core validation journey; async workflow sufficient
- **Advanced search:** Basic filters cover primary use cases; advanced search is enhancement
- **Custom fields:** Adds complexity; standard fields sufficient for MVP validation
- **External integrations:** Not essential for core workflow; can be added based on user feedback
- **Automated payments:** Financial automation requires extensive testing; manual tracking sufficient for MVP
- **Multi-language:** Adds localization complexity; English-only acceptable for initial market
- **Theme customization:** Aesthetic enhancement; not essential for functionality
- **Advanced permissions:** Two roles sufficient for MVP; granular permissions can be added later
- **Audit log viewer:** Logs exist for compliance but UI to view them is secondary feature
- **Multiple export formats:** CSV covers primary need; other formats are enhancements
- **Scheduled reports:** Automation feature; on-demand reports sufficient for MVP
- **Biometric signatures:** Adds device dependency; canvas signatures sufficient for MVP
- **Media attachments:** Adds storage complexity; text feedback sufficient for MVP
- **Messaging:** Separate communication channel; not part of core management workflow
- **Project templates:** Efficiency feature; manual project creation acceptable for MVP
- **Tracking reminders:** Notification enhancement; not essential for core functionality
- **Geolocation:** Privacy and technical complexity; trust-based attendance sufficient for MVP
- **HR integration:** External system dependency; standalone system sufficient for MVP

### 8.4 Post-MVP Roadmap Preview

**Version 2.0 (Next Sprint):**
- Email notifications for key events
- Bulk time entry for multiple days
- Advanced reporting dashboard with charts
- Project templates for quick setup
- Calendar view for attendance
- Enhanced search with saved filters

**Version 3.0 (Future):**
- Mobile native apps (iOS/Android)
- Integration with accounting software (QuickBooks, Xero)
- Automated payment processing
- Custom fields for projects and feedback
- Multi-language support
- Advanced user roles and permissions

**Scalability Improvements Planned:**
- Database optimization for larger datasets
- Caching layer for frequently accessed data
- API rate limiting and performance monitoring
- Horizontal scaling for increased user load
- Advanced security features (2FA, SSO)

## 9. ASSUMPTIONS & DECISIONS

### Business Model
- **Access Model:** Multi-tenant SaaS (each company/organization has separate data)
- **Pricing:** Not defined for MVP (focus on functionality first)
- **User Limits:** Designed for small to medium teams (5-50 engineers per organization)
- **Data Ownership:** Each organization owns their data; managers have full control

### Entity Lifecycle Decisions

**AttendanceRecord:** Full CRUD + audit trail
- **Reason:** Managers need ability to correct errors, but changes must be tracked for accountability

**Project:** Full CRUD + archiving
- **Reason:** Projects with logged hours must be preserved for historical records and payment tracking; archiving instead of deletion maintains data integrity

**WorkHoursEntry:** Full CRUD with time restrictions
- **Reason:** Engineers should be able to correct recent mistakes, but older entries require manager approval to prevent abuse

**PaymentRecord:** Create/View only - immutable
- **Reason:** Financial records must be immutable for audit compliance and legal requirements; any corrections require new entries

**FeedbackEntry:** Create/View + manager responses - original immutable
- **Reason:** Feedback integrity must be maintained; allowing edits would compromise authenticity; manager responses provide context without altering original

**User:** Full CRUD with soft delete
- **Reason:** User accounts may need deactivation but historical data (attendance, hours) must be preserved for records

### From User's Product Idea

**Product:** A comprehensive management portal for overseeing support engineer operations with attendance tracking (digital signatures), work hour monitoring, project assignments with payment tracking, and client feedback management.

**Technical Level:** Not specified; assuming non-technical manager as primary user, so interface should be intuitive and straightforward.

### Key Assumptions Made

**Assumption 1: Single Organization per Deployment**
- **Reasoning:** MVP focuses on one company/organization using the system; multi-tenancy can be added later if needed.

**Assumption 2: Trust-Based Attendance System**
- **Reasoning:** Digital signatures provide verification, but system assumes engineers are honest about check-in/out times; no geolocation or biometric verification needed for MVP.

**Assumption 3: Simple Payment Tracking (Not Processing)**
- **Reasoning:** System tracks payment amounts and status but does not process actual payments; integration with payment processors deferred to post-MVP.

**Assumption 4: Web-Based Only (No Native Apps)**
- **Reasoning:** Responsive web design provides good mobile experience without complexity of native app development; sufficient for MVP validation.

**Assumption 5: English Language Only**
- **Reasoning:** Initial market is English-speaking; multi-language support adds complexity not needed for MVP.

**Assumption 6: No External Integrations**
- **Reasoning:** Standalone system is sufficient for MVP; integrations with email, calendar, accounting software can be added based on user feedback.

**Assumption 7: Manual Feedback Collection**
- **Reasoning:** Simple public form for feedback submission is sufficient; automated feedback requests via email deferred to post-MVP.

**Assumption 8: Basic Two-Role System**
- **Reasoning:** Manager and Engineer roles cover primary use cases; more granular permissions (e.g., Team Lead, Admin, Viewer) can be added later.

**Assumption 9: Standard Work Hours (No Shift Management)**
- **Reasoning:** System assumes standard work schedules; complex shift management, overtime rules, and holiday tracking deferred to post-MVP.

**Assumption 10: Project-Based Work Model**
- **Reasoning:** All work is organized around projects; other work models (e.g., ticket-based, ad-hoc tasks) not supported in MVP.

### Questions Asked & Answers

**Q1: How should the digital signature process work for attendance tracking?**
**A:** Just simple slate where engineer can sign (HTML5 Canvas for drawing signature with mouse/touch)

**Q2: What is the relationship between projects, payment tracking, and work hours?**
**A:** Decide on your own
**Decision Made:** Projects have a budget and hourly rate. Work hours logged by engineers are multiplied by the hourly rate to calculate amount due. Payment records track budget vs actual cost, showing variance. This provides clear financial oversight for managers.

**Q3: How should client feedback be collected and managed?**
**A:** Dummy for now
**Decision Made:** Simple public form (no login required) where clients can submit feedback with project, engineer (optional), rating (1-5 stars), and comments. Managers can view all feedback and add responses. This provides basic feedback collection without complexity.

**Q4: What are the different user roles and their permissions in this system?**
**A:** Support engineers and admin
**Decision Made:** Two roles: Manager/Admin (full access to all features) and Support Engineer (limited access - can sign attendance, log hours, view assigned projects and own feedback). This covers primary use cases while keeping permissions simple.

**Q5: How do you envision project assignments working?**
**A:** Basic
**Decision Made:** Managers create projects with details (name, client, budget, expected hours) and assign engineers from a list. Engineers see assigned projects in their dashboard and can log hours only to assigned projects. Simple and straightforward assignment process.

---

**PRD Complete - Ready for development**