# Support Engineer Management Portal (SEMP)

A comprehensive management portal that enables managers to oversee support engineer operations, including attendance tracking with digital signatures, work hour monitoring, project assignments with payment tracking, and client feedback management.

## 🚀 Features

### For Managers/Administrators

- **Dashboard Overview** - Quick stats on active projects, engineers, attendance, and feedback
- **Attendance Management** - View all engineer attendance records with digital signatures
- **Project Management** - Create projects, assign engineers, track progress and budgets
- **Work Hours Tracking** - Monitor all hours logged across projects and engineers
- **Payment Tracking** - Track project budgets vs actual costs with variance analysis
- **Feedback Management** - View client feedback and add manager responses
- **User Management** - Create and manage user accounts with role assignment

### For Support Engineers

- **Personal Dashboard** - Quick view of assigned projects and today's attendance status
- **Digital Sign In/Out** - Sign attendance using touch/mouse digital signature
- **Log Work Hours** - Log hours worked on assigned projects with notes
- **View My Projects** - See all assigned projects with progress and details
- **View My Feedback** - Review feedback about your work from clients

### Public Features

- **Client Feedback Form** - Public form for clients to submit feedback (accessible at `/feedback-form`)

## 🎯 Demo Credentials

### Manager Account
- **Email:** manager@example.com
- **Password:** demo123
- **Full access to all management features**

### Engineer Accounts
- **Email:** mike@example.com
- **Password:** demo123

- **Email:** jane@example.com
- **Password:** demo123

## 📋 Key Workflows

### Engineer Daily Workflow
1. Sign in to the portal
2. Click "Sign In" on dashboard to check in with digital signature
3. Navigate to "Log Hours" to record work time on projects
4. At end of day, click "Sign Out" to check out with signature
5. System automatically calculates total hours worked

### Manager Project Management
1. Create new project with client name, budget, and expected hours
2. Assign engineers to the project
3. System automatically creates payment tracking record
4. Monitor progress as engineers log hours
5. View budget variance and completion percentage
6. Review client feedback and add responses

### Client Feedback Submission
1. Visit `/feedback-form` (no login required)
2. Select project and optionally an engineer
3. Rate experience (1-5 stars)
4. Provide comments
5. Submit feedback

## 🔒 Security & Data

- **Frontend-only application** - All data stored in browser localStorage
- **Role-based access control** - Separate views and permissions for managers and engineers
- **Immutable financial records** - Payment records cannot be edited for audit compliance
- **Digital signatures** - Captured as base64 images for attendance verification

## 📊 Business Rules

### Attendance
- Engineers can only sign in once per day
- Must sign out with signature to complete attendance record
- Managers can edit/delete records with audit trail

### Projects
- Only managers can create/edit projects
- Projects with logged hours are archived (not deleted)
- Completion calculated as: (Hours Logged / Expected Hours) × 100%

### Work Hours
- Engineers can only log hours on assigned projects
- Cannot log hours for future dates
- Hours must be between 0.5 and 24
- Engineers can edit their entries within 24 hours
- Managers can edit any entry

### Payments
- Automatically created when project is created
- **Immutable** - cannot be edited or deleted (audit compliance)
- Amount Due = Hours Logged × Hourly Rate
- Variance = Budget - Amount Due

### Feedback
- Original feedback **immutable** once submitted
- Managers can add responses (preserved separately)
- Average ratings calculated per engineer and per project

## 🎨 Design Highlights

- **Apple-inspired UI** - Clean, elegant design with generous spacing
- **Gradient accents** - Purple/pink gradient theme throughout
- **Responsive** - Works on desktop, tablet, and mobile
- **Real-time updates** - All changes reflect immediately
- **Toast notifications** - User-friendly success/error messages

## 🛠️ Technology Stack

- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Icons:** Lucide React
- **State Management:** React Context API
- **Data Storage:** Browser localStorage
- **Routing:** Next.js navigation

## 📦 Data Export

All list views support CSV export:
- Attendance records
- Projects
- Work hours
- Payments
- Feedback

Simply click the "Export" button on any list view.

## 🚧 MVP Limitations (By Design)

- **No backend** - All data stored locally in browser
- **Single organization** - Designed for one company/team
- **No email notifications** - Toast notifications only
- **Basic two-role system** - Manager and Engineer roles only
- **English only** - No multi-language support

## 🔮 Future Enhancements (Post-MVP)

- Backend API integration for multi-device sync
- Email notifications for key events
- Advanced reporting with charts
- Project templates
- Calendar view for attendance
- Mobile native apps
- Multi-language support
- Custom fields for projects

## 💡 Usage Tips

1. **Start as Manager** - Log in as manager first to set up projects and assign engineers
2. **Demo Data** - Three demo users are pre-created on first load
3. **Clear Data** - Open browser console and run `localStorage.clear()` to reset all data
4. **Digital Signatures** - Works with mouse on desktop and touch on mobile/tablets
5. **Filters** - Use filter buttons on list views to narrow down results
6. **24-Hour Rule** - Engineers have 24 hours to edit their own work hour entries

## 🆘 Troubleshooting

**Login issues?**
- Make sure you're using the demo credentials exactly as shown
- Try clearing browser cache and localStorage

**Signature not working?**
- Ensure your browser supports HTML5 Canvas
- Try using a different browser (Chrome, Firefox, Safari recommended)

**Data not persisting?**
- Check if browser localStorage is enabled
- Some privacy modes may block localStorage

**Can't edit entries?**
- Engineers can only edit their own entries within 24 hours
- Managers can edit any entry at any time

---

Built with ❤️ for efficient support engineer management
