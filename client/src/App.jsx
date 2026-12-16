import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Verify from './pages/Verify';
import Dashboard from './pages/Dashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Students from './pages/Students';
import AddStudent from './pages/AddStudent';
import EditStudent from './pages/EditStudent';
import StudentProfile from './pages/StudentProfile';
import Departments from './pages/Departments';
import Teachers from './pages/Teachers';
import Subjects from './pages/Subjects';
import Attendance from './pages/Attendance';
import Marks from './pages/Marks';
import MyAttendance from './pages/MyAttendance';
import MyMarks from './pages/MyMarks';
import MyProfile from './pages/MyProfile';
import IdCardPage from './pages/IdCardPage';
import IdCards from './pages/IdCards';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function LoginRoute() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/" replace />;
  return <Login />;
}

// The same URL shows a different page depending on who is signed in
function ByRole({ admin, teacher, student }) {
  const { user } = useAuth();
  const Page = { admin, teacher, student }[user.role];
  return Page ? <Page /> : <Navigate to="/" replace />;
}

function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md p-10 text-center">
      <p className="text-5xl font-bold">404</p>
      <p className="mt-2 text-muted">This page does not exist.</p>
    </div>
  );
}

const only = (roles, element) => <ProtectedRoute roles={roles}>{element}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/verify/:studentId" element={<Verify />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<ByRole admin={Dashboard} teacher={TeacherDashboard} student={StudentDashboard} />} />

        {/* administrator only */}
        <Route path="students" element={only(['admin'], <Students />)} />
        <Route path="students/new" element={only(['admin'], <AddStudent />)} />
        <Route path="students/:id" element={only(['admin'], <StudentProfile />)} />
        <Route path="students/:id/edit" element={only(['admin'], <EditStudent />)} />
        <Route path="students/:id/id-card" element={only(['admin'], <IdCardPage />)} />
        <Route path="departments" element={only(['admin'], <Departments />)} />
        <Route path="teachers" element={only(['admin'], <Teachers />)} />
        <Route path="subjects" element={only(['admin'], <Subjects />)} />
        <Route path="id-cards" element={only(['admin'], <IdCards />)} />
        <Route path="analytics" element={only(['admin'], <Analytics />)} />

        {/* teacher (and admin): attendance and marks entry. student: read-only view of their own */}
        <Route path="attendance" element={<ByRole admin={Attendance} teacher={Attendance} student={MyAttendance} />} />
        <Route path="marks" element={<ByRole admin={Marks} teacher={Marks} student={MyMarks} />} />

        {/* student only */}
        <Route path="profile" element={only(['student'], <MyProfile />)} />
        <Route path="id-card" element={only(['student'], <IdCardPage />)} />

        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
