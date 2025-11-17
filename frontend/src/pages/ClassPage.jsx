import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import './ClassPage.css';

function ClassPage({ apiUrl }) {
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ classId: '', name: '', departmentId: '' });
  const [editingId, setEditingId] = useState(null);
  const [students, setStudents] = useState(null);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDepartments();
    fetchClasses();
  }, [apiUrl]);

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${apiUrl}/departments`);
      if (!response.ok) throw new Error('Failed to fetch departments');
      const data = await response.json();
      setDepartments(data);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const fetchClasses = async (query = '') => {
    setLoading(true);
    try {
      let url = `${apiUrl}/classes`;
      if (query) {
        url += `/search?query=${encodeURIComponent(query)}`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch classes');
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query) {
      fetchClasses(query);
    } else {
      fetchClasses();
    }
  };

  const handleCreate = async () => {
    if (!formData.classId || !formData.name || !formData.departmentId) {
      setAlert({ type: 'warning', message: 'Please fill all fields' });
      return;
    }

    try {
      const response = await fetch(
        `${apiUrl}/classes/dept/${formData.departmentId}/create`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: formData.classId, name: formData.name })
        }
      );
      if (!response.ok) throw new Error('Failed to create class');
      setAlert({ type: 'success', message: 'Class created successfully' });
      setFormData({ classId: '', name: '', departmentId: '' });
      setShowModal(false);
      fetchClasses();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${apiUrl}/classes/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedFields: { name: formData.name } })
      });
      if (!response.ok) throw new Error('Failed to update class');
      setAlert({ type: 'success', message: 'Class updated successfully' });
      setFormData({ classId: '', name: '', departmentId: '' });
      setEditingId(null);
      setShowModal(false);
      fetchClasses();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleDelete = async (classId) => {
    try {
      const response = await fetch(`${apiUrl}/classes/${classId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete class');
      setAlert({ type: 'success', message: 'Class marked as deleted' });
      fetchClasses();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ classId: '', name: '', departmentId: '' });
    setShowModal(true);
  };

  const openEditModal = (cls) => {
    setEditingId(cls.classId);
    setFormData({ classId: cls.classId, name: cls.name, departmentId: cls.departmentId });
    setShowModal(true);
  };

  const fetchStudents = async (classId) => {
    try {
      const response = await fetch(`${apiUrl}/students/class/${classId}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      const data = await response.json();
      setStudents(data);
      setShowStudentsModal(true);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>📚 Classes Management</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + Add Class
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
          placeholder="🔍 Search classes by name..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Class ID</th>
              <th>Department</th>
              <th>Chain Length</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {classes.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center">No classes found</td>
              </tr>
            ) : (
              classes.map(cls => (
                <tr key={cls.classId}>
                  <td>{cls.name}</td>
                  <td className="text-muted">{cls.classId}</td>
                  <td>{cls.departmentId}</td>
                  <td>{cls.chainLength}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn btn-small btn-secondary"
                        onClick={() => fetchStudents(cls.classId)}
                      >
                        Students
                      </button>
                      <button 
                        className="btn btn-small btn-secondary"
                        onClick={() => openEditModal(cls)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-small btn-danger"
                        onClick={() => {
                          if (window.confirm('Delete this class?')) {
                            handleDelete(cls.classId);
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
        title={editingId ? 'Edit Class' : 'Create Class'}
        onClose={() => {
          setShowModal(false);
          setEditingId(null);
        }}
        onConfirm={editingId ? handleUpdate : handleCreate}
        confirmText={editingId ? 'Update' : 'Create'}
      >
        <div className="form-group">
          <label>Department</label>
          <select
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            disabled={editingId !== null}
          >
            <option value="">Select Department</option>
            {departments.map(dept => (
              <option key={dept.departmentId} value={dept.departmentId}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Class ID</label>
          <input
            type="text"
            value={formData.classId}
            onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
            disabled={editingId !== null}
            placeholder="e.g., class-cs-101"
          />
        </div>
        <div className="form-group">
          <label>Class Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Introduction to CS"
          />
        </div>
      </Modal>

      <Modal
        isOpen={showStudentsModal}
        title="Students in Class"
        onClose={() => setShowStudentsModal(false)}
        onConfirm={() => setShowStudentsModal(false)}
        confirmText="Close"
      >
        {students && students.length === 0 ? (
          <p>No students found in this class.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Student ID</th>
              </tr>
            </thead>
            <tbody>
              {students && students.map(student => (
                <tr key={student.studentId}>
                  <td>{student.name}</td>
                  <td>{student.rollNo}</td>
                  <td className="text-muted">{student.studentId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
    </div>
  );
}

export default ClassPage;
