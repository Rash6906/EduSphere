const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const LIST_SQL = `
  SELECT d.id, d.department_name, d.department_code, d.description, d.created_at,
         COUNT(s.id) AS student_count
  FROM departments d
  LEFT JOIN students s ON s.department_id = d.id`;

const findOne = async (id) => {
  const [rows] = await pool.query(`${LIST_SQL} WHERE d.id = ? GROUP BY d.id`, [id]);
  return rows[0];
};

exports.getDepartments = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${LIST_SQL} GROUP BY d.id ORDER BY d.department_name ASC`);
  res.json({ success: true, data: rows.map((r) => ({ ...r, student_count: Number(r.student_count) })) });
});

exports.createDepartment = asyncHandler(async (req, res) => {
  const { department_name, department_code, description } = req.body;
  const [result] = await pool.query(
    'INSERT INTO departments (department_name, department_code, description) VALUES (?, ?, ?)',
    [department_name, department_code, description || null]
  );
  res.status(201).json({ success: true, message: 'Department created', data: await findOne(result.insertId) });
});

exports.updateDepartment = asyncHandler(async (req, res) => {
  const { department_name, department_code, description } = req.body;
  const [result] = await pool.query(
    'UPDATE departments SET department_name = ?, department_code = ?, description = ? WHERE id = ?',
    [department_name, department_code, description || null, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Department not found' });
  res.json({ success: true, message: 'Department updated', data: await findOne(req.params.id) });
});

exports.deleteDepartment = asyncHandler(async (req, res) => {
  // The foreign key uses ON DELETE RESTRICT: MySQL refuses if students still belong to it
  const [result] = await pool.query('DELETE FROM departments WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Department not found' });
  res.json({ success: true, message: 'Department deleted' });
});
