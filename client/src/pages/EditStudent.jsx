import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import { getStudent, updateStudent } from '../services/studentService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    Promise.all([getStudent(id), getDepartments()])
      .then(([s, d]) => { setStudent(s); setDepartments(d); })
      .catch((e) => { toast.error(getErrorMessage(e, 'Could not load the student')); navigate('/students', { replace: true }); })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await updateStudent(id, formData);
      toast.success(`${res.data.full_name} was updated`);
      navigate('/students'); // the list page reloads from the database
    } catch (e) {
      setServerErrors(getFieldErrors(e));
      toast.error(getErrorMessage(e, 'Could not update the student'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card mx-auto max-w-4xl p-7"><div className="skeleton h-96 w-full" /></div>;
  return (
    <div className="mx-auto max-w-4xl">
      <StudentForm student={student} departments={departments} submitting={submitting} serverErrors={serverErrors} submitLabel="Save changes" onSubmit={submit} onCancel={() => navigate(`/students/${id}`)} />
    </div>
  );
}
