import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import CredentialsModal from '../components/CredentialsModal';
import { createStudent } from '../services/studentService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [creds, setCreds] = useState(null);

  useEffect(() => {
    getDepartments().then(setDepartments).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await createStudent(formData);
      toast.success(`${res.data.full_name} was added (${res.data.student_id})`);
      setCreds({ who: res.data.full_name, email: res.data.email, password: res.temporary_password, title: 'Student login created' });
    } catch (e) {
      setServerErrors(getFieldErrors(e));
      toast.error(getErrorMessage(e, 'Could not add the student'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card p-7"><div className="skeleton h-96 w-full" /></div>;
  return (
    <div className="mx-auto max-w-4xl">
      {departments.length === 0 && <p className="card mb-4 p-4 text-sm text-muted">Create a department first (Departments page) so you can assign students to it.</p>}
      <StudentForm departments={departments} submitting={submitting} serverErrors={serverErrors} submitLabel="Add student" onSubmit={submit} onCancel={() => navigate('/students')} />
      <CredentialsModal open={!!creds} {...(creds || {})} onClose={() => { setCreds(null); navigate('/students'); }} />
    </div>
  );
}
