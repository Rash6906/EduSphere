import { useEffect, useState } from 'react';
import { getSubjects } from '../services/staffService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

// Admin gets every subject, a teacher gets only the ones assigned to them (the server decides)
export default function useSubjects() {
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getSubjects().then(setSubjects).catch((e) => toast.error(getErrorMessage(e, 'Could not load subjects'))).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { subjects, loading };
}
