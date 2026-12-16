// Builds the page title and breadcrumb trail from the current URL
export const getRouteMeta = (pathname, role = 'admin') => {
  const home = { label: role === 'admin' ? 'Dashboard' : 'Home', to: '/' };
  const seg = pathname.split('/').filter(Boolean);
  if (seg.length === 0) return { title: role === 'student' ? 'My Dashboard' : role === 'teacher' ? 'Teacher Dashboard' : 'Dashboard', crumbs: [home] };

  if (seg[0] === 'students') {
    const students = { label: 'Students', to: '/students' };
    if (seg.length === 1) return { title: 'Students', crumbs: [home, students] };
    if (seg[1] === 'new') return { title: 'Add Student', crumbs: [home, students, { label: 'Add Student' }] };
    if (seg[2] === 'edit') return { title: 'Edit Student', crumbs: [home, students, { label: 'Profile', to: `/students/${seg[1]}` }, { label: 'Edit' }] };
    if (seg[2] === 'id-card') return { title: 'ID Card', crumbs: [home, students, { label: 'Profile', to: `/students/${seg[1]}` }, { label: 'ID Card' }] };
    return { title: 'Student Profile', crumbs: [home, students, { label: 'Profile' }] };
  }
  const titles = {
    departments: 'Departments', analytics: 'Reports & Analytics', settings: 'Settings', teachers: 'Teachers', subjects: 'Subjects',
    attendance: role === 'student' ? 'My Attendance' : 'Attendance', marks: role === 'student' ? 'My Marks' : 'Marks',
    profile: 'My Profile', 'id-card': 'My ID Card', 'id-cards': 'ID Cards',
  };
  const title = titles[seg[0]] || 'Page not found';
  return { title, crumbs: [home, { label: title }] };
};
