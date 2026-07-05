import React, { useEffect, useState, useCallback } from 'react';
import { api } from './api.js';
import Sidebar from './components/Sidebar.jsx';
import MasterDashboard from './components/MasterDashboard.jsx';
import DepartmentView from './components/DepartmentView.jsx';
import TaskFormModal from './components/TaskFormModal.jsx';

export default function App() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [meta, setMeta] = useState({ statuses: [], priorities: [] });
  const [current, setCurrent] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState(null); // { task, defaultDepartment }
  const [toast, setToast] = useState(null);
  const [booted, setBooted] = useState(false);

  const notify = useCallback((message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadMeta = useCallback(async () => {
    const [depts, emps, m] = await Promise.all([api.departments(), api.employees(), api.meta()]);
    setDepartments(depts);
    setEmployees(emps);
    setMeta(m);
  }, []);

  useEffect(() => {
    loadMeta().then(() => setBooted(true)).catch((e) => notify(e.message, 'error'));
  }, [loadMeta, notify]);

  // Refresh department counts + trigger child reloads after any mutation
  const refreshAll = useCallback(async () => {
    await loadMeta();
    setRefreshKey((k) => k + 1);
  }, [loadMeta]);

  const handleExport = (filters) => {
    window.location.href = api.exportUrl(filters);
  };

  const handleSave = async (data) => {
    if (modal?.task) {
      await api.updateTask(modal.task.id, data);
      notify('Task updated');
    } else {
      await api.createTask(data);
      notify('Task created');
    }
    setModal(null);
    await refreshAll();
  };

  if (!booted) {
    return <div className="loading" style={{ marginTop: 120 }}>⚡ Loading PGPL Task Management…</div>;
  }

  const currentDept = departments.find((d) => d.name === current);

  return (
    <div className="app">
      <Sidebar departments={departments} current={current} onSelect={setCurrent} />
      <main className="main">
        {current === 'dashboard' ? (
          <MasterDashboard
            key={`dash-${refreshKey}`}
            departments={departments}
            employees={employees}
            meta={meta}
            onExport={handleExport}
          />
        ) : currentDept ? (
          <DepartmentView
            department={currentDept}
            meta={meta}
            refreshKey={refreshKey}
            onAdd={(dept) => setModal({ task: null, defaultDepartment: dept })}
            onEdit={(task) => setModal({ task, defaultDepartment: task.department })}
            onExport={handleExport}
            onDeleteTask={refreshAll}
            notify={notify}
          />
        ) : null}
      </main>

      {modal && (
        <TaskFormModal
          task={modal.task}
          departments={departments}
          meta={meta}
          defaultDepartment={modal.defaultDepartment}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast--error' : ''}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
