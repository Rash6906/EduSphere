import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FilterX, UserPlus, UsersRound } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import StudentTable from '../components/StudentTable';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import { deleteStudent, getStudents } from '../services/studentService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';

const LIMIT = 10;

export default function Students() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const urlSearch = params.get('search') || '';

  const [search, setSearch] = useState(urlSearch);
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [departments, setDepartments] = useState([]);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: LIMIT });
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);

  const debouncedSearch = useDebounce(search, 400);

  // Navbar search (?search=...) updates this page's search box
  useEffect(() => { setSearch(urlSearch); setPage(1); }, [urlSearch]);
  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, []);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    try {
      const res = await getStudents({ search: debouncedSearch.trim(), department, year, status, sortBy, order, page, limit: LIMIT });
      if (id !== requestId.current) return; // a newer request replaced this one
      setRows(res.data);
      setPagination(res.pagination);
      if (res.pagination.page > res.pagination.totalPages) setPage(res.pagination.totalPages);
    } catch (e) {
      if (id === requestId.current) toast.error(getErrorMessage(e, 'Could not load students'));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, department, year, status, sortBy, order, page]);

  useEffect(() => { load(); }, [load]);

  const onSort = (key) => {
    if (key === sortBy) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setOrder('asc'); }
    setPage(1);
  };
  const changeFilter = (setter) => (e) => { setter(e.target.value); setPage(1); };
  const hasFilters = search || department || year || status;
  const clearFilters = () => { setSearch(''); setDepartment(''); setYear(''); setStatus(''); setPage(1); if (urlSearch) navigate('/students', { replace: true }); };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(toDelete.id);
      toast.success(`${toDelete.full_name} was deleted`);
      setToDelete(null);
      load();
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not delete the student'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="lg:max-w-md lg:flex-1"><SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} /></div>
          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 lg:flex lg:flex-none">
            <select className="input lg:w-48" value={department} onChange={changeFilter(setDepartment)} aria-label="Filter by department">
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.department_name}</option>)}
            </select>
            <select className="input lg:w-36" value={year} onChange={changeFilter(setYear)} aria-label="Filter by academic year">
              <option value="">All years</option>
              {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>Year {y}</option>)}
            </select>
            <select className="input lg:w-36" value={status} onChange={changeFilter(setStatus)} aria-label="Filter by status">
              <option value="">All statuses</option><option>Active</option><option>Inactive</option>
            </select>
            <button className="btn-ghost" onClick={clearFilters} disabled={!hasFilters}><FilterX className="h-4 w-4" /> Clear</button>
          </div>
          <Link to="/students/new" className="btn-primary lg:ml-auto"><UserPlus className="h-4 w-4" /> Add Student</Link>
        </div>
      </section>

      <section className="card overflow-hidden">
        {!loading && rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><UsersRound className="h-8 w-8" /></span>
            <h3 className="mt-5 text-lg font-bold">{hasFilters ? 'No students match your filters' : 'No student records yet'}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">{hasFilters ? 'Try a different search term or clear the filters.' : 'Add your first student to start building the records.'}</p>
            {hasFilters ? <button className="btn-ghost mt-5" onClick={clearFilters}><FilterX className="h-4 w-4" /> Clear filters</button> : <Link to="/students/new" className="btn-primary mt-5"><UserPlus className="h-4 w-4" /> Add Student</Link>}
          </div>
        ) : (
          <>
            <StudentTable students={rows} loading={loading} rows={LIMIT} sortBy={sortBy} order={order} onSort={onSort}
              onView={(s) => navigate(`/students/${s.id}`)} onEdit={(s) => navigate(`/students/${s.id}/edit`)} onCard={(s) => navigate(`/students/${s.id}/id-card`)} onDelete={setToDelete} />
            <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} limit={pagination.limit} onPage={setPage} />
          </>
        )}
      </section>

      <ConfirmModal open={!!toDelete} title="Delete student?" loading={deleting} onConfirm={confirmDelete} onClose={() => setToDelete(null)}
        message={toDelete ? `This will permanently remove ${toDelete.full_name} (${toDelete.student_id}). This action cannot be undone.` : ''} />
    </div>
  );
}
