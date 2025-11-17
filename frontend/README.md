# Blockchain Attendance Management System (BAMS) - Frontend

A complete React-based frontend for the Blockchain Attendance Management System, built with Vite for rapid development and providing a comprehensive UI to test all backend functionality.

## Features

✅ **Complete CRUD Operations**
- Departments: Create, Read, Update, Delete with view classes
- Classes: Create, Read, Update, Delete with search and view students
- Students: Create, Read, Update, Delete with search by name/roll number
- Attendance: Mark, Query, and view records at multiple levels

✅ **Advanced Queries**
- Student-level attendance by date
- Class-level attendance by date
- Department-level attendance by date
- Student attendance history

✅ **Blockchain Validation**
- Validate entire blockchain structure
- Check hash integrity across all chains
- Verify parent-child genesis hash relationships
- Display validation errors with detailed feedback

✅ **User Experience**
- Tab-based navigation
- Responsive design
- Modal dialogs for forms
- Alert notifications with auto-dismiss
- Loading spinners for async operations
- Search and filter capabilities
- Status badges for attendance records

## Project Structure

```
frontend/
├── .env                    # Development environment variables
├── .env.production         # Production environment variables
├── src/
│   ├── App.jsx            # Main app component with routing
│   ├── App.css            # App styling
│   ├── index.html         # Entry point
│   ├── main.jsx           # React entry
│   ├── components/
│   │   ├── Navigation.jsx  # Tab-based navigation
│   │   ├── Navigation.css
│   │   ├── Modal.jsx       # Reusable modal component
│   │   ├── Modal.css
│   │   ├── Alert.jsx       # Notification component
│   │   ├── Alert.css
│   │   ├── LoadingSpinner.jsx
│   │   └── LoadingSpinner.css
│   └── pages/
│       ├── DepartmentPage.jsx    # Department management
│       ├── DepartmentPage.css
│       ├── ClassPage.jsx         # Class management
│       ├── ClassPage.css
│       ├── StudentPage.jsx       # Student management
│       ├── StudentPage.css
│       ├── AttendancePage.jsx    # Attendance operations
│       ├── AttendancePage.css
│       ├── ValidationPage.jsx    # Blockchain validation
│       └── ValidationPage.css
├── package.json
├── vite.config.js
└── README.md
```

## Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- Backend server running on http://localhost:4000 (or configured URL)

### Setup

1. **Clone and navigate:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**

Create `.env` file for development:
```env
VITE_API_URL=http://localhost:4000/api
```

For production (`.env.production`):
```env
VITE_API_URL=https://your-production-api.com/api
```

## Running the Application

### Development Mode
```bash
npm run dev
```
Opens at `http://localhost:5173` with hot module reloading

### Production Build
```bash
npm run build
```
Generates optimized build in `dist/` directory

### Preview Production Build
```bash
npm run preview
```

## API Integration

All pages communicate with the backend through environment-configured API URL. The API URL is read from `VITE_API_URL` environment variable and passed to all page components.

### Endpoints Used

#### Departments
- `GET /departments` - List all departments
- `POST /departments` - Create department
- `PUT /departments/:id` - Update department
- `DELETE /departments/:id` - Delete department
- `GET /departments/:id/classes` - Get classes in department

#### Classes
- `GET /classes` - List all classes
- `GET /classes/search?query=` - Search classes
- `GET /classes/dept/:departmentId` - Get classes by department
- `POST /classes/:departmentId/create` - Create class
- `PUT /classes/:id` - Update class
- `DELETE /classes/:id` - Delete class

#### Students
- `GET /students` - List all students
- `GET /students/search?query=` - Search students by name/roll number
- `GET /students/class/:classId` - Get students in class
- `POST /students/:classId/create` - Create student
- `PUT /students/:id` - Update student
- `DELETE /students/:id` - Delete student
- `GET /students/:id/history` - Get student attendance history

#### Attendance
- `POST /attendance/:studentId` - Mark attendance
- `GET /attendance/student/:studentId/date` - Get student attendance by date
- `GET /attendance/class/:classId/date` - Get class attendance by date
- `GET /attendance/dept/:departmentId/date` - Get department attendance by date

#### Validation
- `GET /validate` - Validate all blockchain chains

## Components

### Navigation
Tab-based navigation between different sections with active state highlighting.

**Props:**
- `currentPage` - Currently active page
- `setCurrentPage` - Function to switch pages

### Modal
Reusable modal dialog for forms and confirmations.

**Props:**
- `isOpen` - Show/hide modal
- `title` - Modal title
- `onClose` - Close callback
- `onConfirm` - Confirm callback
- `confirmText` - Text for confirm button
- `children` - Modal content

### Alert
Notification component with auto-dismiss capability.

**Props:**
- `type` - 'success', 'error', 'warning', or 'info'
- `message` - Alert message
- `onClose` - Close callback
- `duration` - Auto-dismiss duration (default 3000ms)

### LoadingSpinner
Loading indicator for async operations.

## Page Features

### 🏛️ Department Page
- View all departments in card grid layout
- Create new departments with form validation
- Update department details
- Delete departments (soft delete)
- View all classes in a department
- Real-time error handling

### 📚 Class Page
- View all classes in table layout
- Search classes by name
- Filter classes by department
- Create new classes with department selection
- Update class details
- Delete classes (soft delete)
- View all students in a class
- Responsive table design

### 👤 Student Page
- View all students in table layout
- Search students by name or roll number
- Create new students with class assignment
- Update student details
- Delete students (soft delete)
- View attendance history per student
- Display attendance records with status badges

### ✅ Attendance Page
- **Mark Attendance**: Select student and mark as Present/Absent/Leave
- **Student Records**: Query attendance for specific student on date
- **Class Records**: Query attendance for entire class on date
- **Department Records**: Query attendance for entire department on date
- Results displayed in JSON format for detailed inspection

### 🔍 Validation Page
- Validate entire blockchain structure
- Expandable department cards showing validation status
- Nested class and student validation results
- Display validation errors with specific block references
- Show genesis hash parent matching verification
- Color-coded success/error indicators

## Environment Variables

### Development (.env)
```env
VITE_API_URL=http://localhost:4000/api
```

### Production (.env.production)
```env
VITE_API_URL=https://your-production-api.com/api
```

The `VITE_` prefix is required for Vite to expose the variable to the client.

## Error Handling

All API calls include error handling:
- Network errors display error alert
- Invalid responses throw detailed error messages
- Form validation prevents submission of incomplete data
- Failed operations show specific error messages

## Styling

- **CSS Modules**: Each component has its own CSS file
- **Responsive Design**: Mobile-friendly layouts
- **Color Scheme**: 
  - Primary: #667eea (blue)
  - Success: #27ae60 (green)
  - Warning: #f39c12 (orange)
  - Danger: #e74c3c (red)
  - Info: #3498db (light blue)

## Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview the production build locally
npm run preview

# Deploy the dist/ folder to your hosting
```

## Troubleshooting

### Backend Connection Issues
- Verify backend is running on configured URL
- Check `VITE_API_URL` in `.env` file
- Open browser DevTools → Network tab to see API calls
- Ensure CORS is enabled on backend

### API Errors
- Check backend console for detailed error messages
- Verify request payload matches expected format
- Ensure required fields are provided in forms

### Data Not Displaying
- Check browser console for JavaScript errors
- Verify API responses contain expected data structure
- Check network requests in DevTools

## Technologies

- **React 19.2.0** - UI framework
- **Vite** - Build tool and dev server
- **JavaScript (ES6+)** - Programming language
- **CSS3** - Styling

## Performance

- Fast hot module reloading in development
- Optimized production build with tree-shaking
- Component-based architecture for code reusability
- Efficient re-rendering with React hooks
- Minimal bundle size with Vite

## Testing Checklist

Before deployment, verify all functionality:

- [ ] Department CRUD operations work
- [ ] Class CRUD and search functionality
- [ ] Student CRUD and search by name/roll number
- [ ] Attendance marking (Present/Absent/Leave)
- [ ] Attendance queries by student/class/department
- [ ] Attendance history display
- [ ] Blockchain validation works and shows results
- [ ] Error alerts display for invalid operations
- [ ] Loading spinners show during API calls
- [ ] Modal forms validate input
- [ ] Search filters work correctly
- [ ] Responsive design on mobile devices
- [ ] Environment variables load correctly

## Notes

- All operations are tested against the complete blockchain backend
- The frontend provides a comprehensive testing interface for all 31 backend endpoints
- Environment variables allow easy backend URL switching without code changes
- Component architecture enables easy extension with additional features
