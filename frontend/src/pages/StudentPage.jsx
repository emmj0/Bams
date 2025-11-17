import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import './StudentPage.css';

function StudentPage({ apiUrl }) {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ studentId: '', name: '', rollNo: '', classId: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceHistory, setAttendanceHistory] = useState(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, [apiUrl]);

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${apiUrl}/classes/search?query=`);
      if (response.ok) {
        const data = await response.json();
        setClasses(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudents = async (query = '') => {
    setLoading(true);
    try {
      let url = `${apiUrl}/students`;
      if (query) {
        url += `/search?query=${encodeURIComponent(query)}`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch students');
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query) {
      fetchStudents(query);
    } else {
      fetchStudents();
    }
  };

  const handleCreate = async () => {
    if (!formData.studentId || !formData.name || !formData.rollNo || !formData.classId) {
      setAlert({ type: 'warning', message: 'Please fill all fields' });
      return;
    }

    try {
      const response = await fetch(
        `${apiUrl}/students/class/${formData.classId}/create`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: formData.studentId,
            name: formData.name,
            rollNo: formData.rollNo
          })
        }
      );
      if (!response.ok) throw new Error('Failed to create student');
      setAlert({ type: 'success', message: 'Student created successfully' });
      setFormData({ studentId: '', name: '', rollNo: '', classId: '' });
      setShowModal(false);
      fetchStudents();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${apiUrl}/students/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          updatedFields: { 
            name: formData.name,
            rollNo: formData.rollNo
          } 
        })
      });
      if (!response.ok) throw new Error('Failed to update student');
      setAlert({ type: 'success', message: 'Student updated successfully' });
      setFormData({ studentId: '', name: '', rollNo: '', classId: '' });
      setEditingId(null);
      setShowModal(false);
      fetchStudents();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleDelete = async (studentId) => {
    try {
      const response = await fetch(`${apiUrl}/students/${studentId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete student');
      setAlert({ type: 'success', message: 'Student marked as deleted' });
      fetchStudents();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ studentId: '', name: '', rollNo: '', classId: '' });
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.studentId);
    setFormData({
      studentId: student.studentId,
      name: student.name,
      rollNo: student.rollNo,
      classId: student.classId
    });
    setShowModal(true);
  };

  const fetchAttendanceHistory = async (studentId) => {
    try {
      const response = await fetch(`${apiUrl}/attendance/student/${studentId}/history`);
      if (!response.ok) throw new Error('Failed to fetch attendance history');
      const data = await response.json();
      setAttendanceHistory(data);
      setShowHistoryModal(true);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>👨‍🎓 Students Management</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + Add Student
        </button>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="search-box">
        <input
          type="text"
          placeholder="🔍 Search by name or roll number..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Roll No</th>
              <th>Student ID</th>
              <th>Class ID</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center">No students found</td>
              </tr>
            ) : (
              students.map(student => (
                <tr key={student.studentId}>
                  <td>{student.name}</td>
                  <td>{student.rollNo}</td>
                  <td className="text-muted">{student.studentId}</td>
                  <td className="text-muted">{student.classId}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn btn-small btn-secondary"
                        onClick={() => fetchAttendanceHistory(student.studentId)}
                      >
                        History
                      </button>
                      <button 
                        className="btn btn-small btn-secondary"
                        onClick={() => openEditModal(student)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-small btn-danger"
                        onClick={() => {
                          if (window.confirm('Delete this student?')) {
                            handleDelete(student.studentId);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        title={editingId ? 'Edit Student' : 'Add Student'}
        onClose={() => {
          setShowModal(false);
          setEditingId(null);
        }}
        onConfirm={editingId ? handleUpdate : handleCreate}
        confirmText={editingId ? 'Update' : 'Create'}
      >
        <div className="form-group">
          <label>Class</label>
          <select
            value={formData.classId}
            onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
            disabled={editingId !== null}
          >
            <option value="">Select Class</option>
            {classes.map(cls => (
              <option key={cls.classId} value={cls.classId}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Student ID</label>
          <input
            type="text"
            value={formData.studentId}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
            disabled={editingId !== null}
            placeholder="e.g., stu-22f-3650"
          />
        </div>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Student Name"
          />
        </div>
        <div className="form-group">
          <label>Roll Number</label>
          <input
            type="text"
            value={formData.rollNo}
            onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
            placeholder="e.g., 22F-3650"
          />
        </div>
      </Modal>

      <Modal
        isOpen={showHistoryModal}
        title="Attendance History"
        onClose={() => setShowHistoryModal(false)}
        onConfirm={() => setShowHistoryModal(false)}
        confirmText="Close"
      >
        {attendanceHistory && (
          <>
            <p><strong>Student:</strong> {attendanceHistory.name} ({attendanceHistory.rollNo})</p>
            <p><strong>Total Records:</strong> {attendanceHistory.totalAttendanceRecords}</p>
            {attendanceHistory.totalAttendanceRecords === 0 ? (
              <p>No attendance records found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceHistory.attendanceHistory && attendanceHistory.attendanceHistory.map((record, idx) => (
                    <tr key={idx}>
                      <td>{new Date(record.timestamp).toLocaleString()}</td>
                      <td>
                        <span className={`badge badge-${record.transaction.status.toLowerCase()}`}>
                          {record.transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}

export default StudentPage;
