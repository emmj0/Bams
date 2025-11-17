import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import './DepartmentPage.css';

function DepartmentPage({ apiUrl }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ departmentId: '', name: '' });
  const [editingId, setEditingId] = useState(null);
  const [classes, setClasses] = useState(null);
  const [showClassesModal, setShowClassesModal] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, [apiUrl]);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/departments`);
      if (!response.ok) throw new Error('Failed to fetch departments');
      const data = await response.json();
      setDepartments(data);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.departmentId || !formData.name) {
      setAlert({ type: 'warning', message: 'Please fill all fields' });
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/departments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!response.ok) throw new Error('Failed to create department');
      setAlert({ type: 'success', message: 'Department created successfully' });
      setFormData({ departmentId: '', name: '' });
      setShowModal(false);
      fetchDepartments();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${apiUrl}/departments/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedFields: { name: formData.name } })
      });
      if (!response.ok) throw new Error('Failed to update department');
      setAlert({ type: 'success', message: 'Department updated successfully' });
      setFormData({ departmentId: '', name: '' });
      setEditingId(null);
      setShowModal(false);
      fetchDepartments();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`${apiUrl}/departments/${editingId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete department');
      setAlert({ type: 'success', message: 'Department marked as deleted' });
      setEditingId(null);
      setShowModal(false);
      fetchDepartments();
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ departmentId: '', name: '' });
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.departmentId);
    setFormData({ departmentId: dept.departmentId, name: dept.name });
    setShowModal(true);
  };

  const fetchClasses = async (departmentId) => {
    try {
      const response = await fetch(`${apiUrl}/departments/${departmentId}/classes`);
      if (!response.ok) throw new Error('Failed to fetch classes');
      const data = await response.json();
      setClasses(data);
      setShowClassesModal(true);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>🏛️ Departments Management</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + Add Department
        </button>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="departments-grid">
        {departments.length === 0 ? (
          <div className="empty-state">
            <p>No departments found. Create one to get started!</p>
          </div>
        ) : (
          departments.map(dept => (
            <div key={dept.departmentId} className="card">
              <h3>{dept.name}</h3>
              <p className="text-muted">ID: {dept.departmentId}</p>
              <p className="text-small">Chain Length: {dept.chainLength}</p>
              <div className="card-actions">
                <button 
                  className="btn btn-small btn-secondary"
                  onClick={() => fetchClasses(dept.departmentId)}
                >
                  View Classes
                </button>
                <button 
                  className="btn btn-small btn-secondary"
                  onClick={() => openEditModal(dept)}
                >
                  Edit
                </button>
                <button 
                  className="btn btn-small btn-danger"
                  onClick={() => {
                    setEditingId(dept.departmentId);
                    setFormData({ departmentId: dept.departmentId, name: dept.name });
                    if (window.confirm('Delete this department?')) {
                      handleDelete();
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={showModal}
        title={editingId ? 'Edit Department' : 'Create Department'}
        onClose={() => {
          setShowModal(false);
          setEditingId(null);
        }}
        onConfirm={editingId ? handleUpdate : handleCreate}
        confirmText={editingId ? 'Update' : 'Create'}
      >
        <div className="form-group">
          <label>Department ID</label>
          <input
            type="text"
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            disabled={editingId !== null}
            placeholder="e.g., dept-computing"
          />
        </div>
        <div className="form-group">
          <label>Department Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., School of Computing"
          />
        </div>
      </Modal>

      <Modal
        isOpen={showClassesModal}
        title="Classes in Department"
        onClose={() => setShowClassesModal(false)}
        onConfirm={() => setShowClassesModal(false)}
        confirmText="Close"
      >
        {classes && classes.length === 0 ? (
          <p>No classes found in this department.</p>
        ) : (
          <ul className="list">
            {classes && classes.map(cls => (
              <li key={cls.classId}>
                <strong>{cls.name}</strong> (ID: {cls.classId})
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}

export default DepartmentPage;
