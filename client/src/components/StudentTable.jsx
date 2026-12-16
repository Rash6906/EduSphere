import { ArrowDown, ArrowUp, ArrowUpDown, CreditCard, Eye, Pencil, Trash2 } from 'lucide-react';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';
import { ordinal } from '../utils/format';

const COLUMNS = [
  { key: 'student_id', label: 'Student ID', sortable: true },
  { key: 'full_name', label: 'Student', sortable: true },
  { key: 'phone', label: 'Phone' },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'year_of_study', label: 'Year', sortable: true },
  { key: 'gender', label: 'Gender', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Actions' },
];

export default function StudentTable({ students, loading, rows = 8, sortBy, order, onSort, onView, onEdit, onDelete, onCard }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-collapse">
        <thead>
          <tr>
            {COLUMNS.map((c) => {
              const active = sortBy === c.key;
              const Icon = !active ? ArrowUpDown : order === 'asc' ? ArrowUp : ArrowDown;
              return (
                <th key={c.key} className="th" aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sortable ? (
                    <button onClick={() => onSort(c.key)} className={`inline-flex items-center gap-1.5 font-semibold hover:text-ink ${active ? 'text-brand' : ''}`}>
                      {c.label}<Icon className="h-3.5 w-3.5" />
                    </button>
                  ) : c.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: rows }).map((_, i) => (
                <tr key={i} className="row">
                  {COLUMNS.map((c) => <td key={c.key} className="td"><div className={`skeleton h-5 ${c.key === 'photo' ? 'w-10 !rounded-full' : 'w-24'}`} /></td>)}
                </tr>
              ))
            : students.map((s) => (
                <tr key={s.id} className="row">
                  <td className="td"><span className="rounded-lg px-2 py-1 text-xs font-bold text-brand" style={{ background: 'var(--primary-soft)' }}>{s.student_id}</span></td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.full_name} src={s.profile_photo} size={38} />
                      <div className="min-w-0"><p className="font-bold leading-tight">{s.full_name}</p><p className="text-xs text-muted">{s.email}</p></div>
                    </div>
                  </td>
                  <td className="td text-muted">{s.phone}</td>
                  <td className="td" title={s.department_name}>{s.department_name}</td>
                  <td className="td">{ordinal(s.year_of_study)} year</td>
                  <td className="td">{s.gender}</td>
                  <td className="td"><StatusBadge status={s.status} /></td>
                  <td className="td">
                    <div className="flex gap-1.5">
                      <button className="act act-view" onClick={() => onView(s)} aria-label={`View ${s.full_name}`} title="View profile"><Eye className="h-4 w-4" /></button>
                      <button className="act act-card" onClick={() => onCard(s)} aria-label={`ID card for ${s.full_name}`} title="ID card"><CreditCard className="h-4 w-4" /></button>
                      <button className="act act-edit" onClick={() => onEdit(s)} aria-label={`Edit ${s.full_name}`} title="Edit"><Pencil className="h-4 w-4" /></button>
                      <button className="act act-del" onClick={() => onDelete(s)} aria-label={`Delete ${s.full_name}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
