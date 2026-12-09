import React, { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../../Context/AuthContext';
import Header from '../other/Header';

const emptyEmployee = { firstName: '', email: '', password: '' };
const emptyTask = { employeeId: '', taskTitle: '', taskDescription: '', taskDate: '', category: '', status: 'newTask' };
const statusLabels = { newTask: 'New', active: 'Active', completed: 'Completed', failed: 'Failed' };

const getStatus = (task) => {
  if (task.completed) return 'completed';
  if (task.failed) return 'failed';
  if (task.active) return 'active';
  return 'newTask';
};

const withCounts = (employee) => {
  const taskCounts = { newTask: 0, active: 0, completed: 0, failed: 0 };
  (employee.tasks || []).forEach((task) => { taskCounts[getStatus(task)] += 1; });
  return { ...employee, tasks: employee.tasks || [], taskCounts };
};

const statusFlags = (status) => ({
  newTask: status === 'newTask',
  active: status === 'active',
  completed: status === 'completed',
  failed: status === 'failed'
});

const Field = ({ label, ...props }) => (
  <label className="block text-sm text-gray-300">
    <span className="mb-1 block">{label}</span>
    <input {...props} className="w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white outline-none focus:border-emerald-500" />
  </label>
);

const AdminDashboard = ({ changeUser }) => {
  const [userData, setUserData] = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [editingTask, setEditingTask] = useState(null);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');

  const employees = userData || [];
  const allTasks = useMemo(() => employees.flatMap((employee) =>
    (employee.tasks || []).map((task, index) => ({ ...task, employeeId: employee.id, employeeName: employee.firstName, taskIndex: index }))
  ), [employees]);

  const totals = useMemo(() => employees.reduce((sum, employee) => {
    const counts = withCounts(employee).taskCounts;
    Object.keys(sum).forEach((key) => { sum[key] += counts[key]; });
    return sum;
  }, { newTask: 0, active: 0, completed: 0, failed: 0 }), [employees]);

  const saveEmployee = (event) => {
    event.preventDefault();
    const clean = { firstName: employeeForm.firstName.trim(), email: employeeForm.email.trim().toLowerCase(), password: employeeForm.password };
    if (!clean.firstName || !clean.email || !clean.password) return alert('Please fill all employee fields.');
    const duplicate = employees.some((employee) => employee.email.toLowerCase() === clean.email && employee.id !== editingEmployeeId);
    if (duplicate) return alert('This email is already assigned to another employee.');

    if (editingEmployeeId !== null) {
      setUserData((previous) => previous.map((employee) => employee.id === editingEmployeeId ? withCounts({ ...employee, ...clean }) : employee));
    } else {
      const nextId = Math.max(0, ...employees.map((employee) => Number(employee.id) || 0)) + 1;
      setUserData((previous) => [...previous, withCounts({ id: nextId, ...clean, tasks: [] })]);
    }
    setEmployeeForm(emptyEmployee);
    setEditingEmployeeId(null);
  };

  const editEmployee = (employee) => {
    setEmployeeForm({ firstName: employee.firstName, email: employee.email, password: employee.password });
    setEditingEmployeeId(employee.id);
    setActiveTab('employees');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteEmployee = (employee) => {
    if (!window.confirm(`Delete ${employee.firstName} and all their tasks?`)) return;
    setUserData((previous) => previous.filter((item) => item.id !== employee.id));
    if (editingEmployeeId === employee.id) { setEmployeeForm(emptyEmployee); setEditingEmployeeId(null); }
  };

  const saveTask = (event) => {
    event.preventDefault();
    const employeeId = Number(taskForm.employeeId);
    const employee = employees.find((item) => item.id === employeeId);
    if (!employee) return alert('Please select an employee.');
    if (!taskForm.taskTitle.trim() || !taskForm.taskDate || !taskForm.category.trim()) return alert('Please fill task title, date and category.');
    const task = {
      taskTitle: taskForm.taskTitle.trim(), taskDescription: taskForm.taskDescription.trim(),
      taskDate: taskForm.taskDate, category: taskForm.category.trim(), ...statusFlags(taskForm.status)
    };
    setUserData((previous) => previous.map((item) => {
      if (item.id !== employeeId) return item;
      const tasks = [...(item.tasks || [])];
      if (editingTask) tasks[editingTask.taskIndex] = task;
      else tasks.push(task);
      return withCounts({ ...item, tasks });
    }));
    setTaskForm(emptyTask);
    setEditingTask(null);
  };

  const editTask = (task) => {
    setTaskForm({ employeeId: String(task.employeeId), taskTitle: task.taskTitle, taskDescription: task.taskDescription || '', taskDate: task.taskDate, category: task.category, status: getStatus(task) });
    setEditingTask({ employeeId: task.employeeId, taskIndex: task.taskIndex });
    setActiveTab('tasks');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteTask = (task) => {
    if (!window.confirm(`Delete task "${task.taskTitle}"?`)) return;
    setUserData((previous) => previous.map((employee) => {
      if (employee.id !== task.employeeId) return employee;
      return withCounts({ ...employee, tasks: employee.tasks.filter((_, index) => index !== task.taskIndex) });
    }));
    if (editingTask?.employeeId === task.employeeId && editingTask?.taskIndex === task.taskIndex) {
      setTaskForm(emptyTask); setEditingTask(null);
    }
  };

  const tabs = [ ['overview', 'Overview'], ['employees', 'Employees'], ['tasks', 'Tasks'] ];

  return (
    <main className="min-h-screen bg-[#111] p-4 text-white sm:p-7">
      <Header changeUser={changeUser} data={{ firstName: 'Admin' }} />
      <div className="mt-7 flex flex-wrap gap-2 border-b border-gray-700 pb-3">
        {tabs.map(([id, label]) => <button key={id} onClick={() => setActiveTab(id)} className={`rounded-lg px-5 py-2 text-sm font-semibold ${activeTab === id ? 'bg-emerald-500 text-black' : 'bg-[#242424] text-gray-300 hover:bg-[#333]'}`}>{label}</button>)}
      </div>

      {activeTab === 'overview' && <section className="mt-6">
        <h2 className="mb-4 text-2xl font-bold">Dashboard Overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Object.entries(statusLabels).map(([key, label]) => <div key={key} className="rounded-xl border border-gray-700 bg-[#202020] p-5"><p className="text-sm text-gray-400">{label} Tasks</p><p className="mt-2 text-3xl font-bold">{totals[key]}</p></div>)}
        </div>
        <div className="mt-6 overflow-x-auto rounded-xl bg-[#202020] p-4">
          <h3 className="mb-4 text-lg font-semibold">Employee Task Summary</h3>
          <table className="w-full min-w-[650px] text-left text-sm"><thead className="text-gray-400"><tr>{['Employee','Email','New','Active','Completed','Failed'].map((item) => <th key={item} className="p-3">{item}</th>)}</tr></thead><tbody>{employees.map((employee) => { const count = withCounts(employee).taskCounts; return <tr key={employee.id} className="border-t border-gray-700"><td className="p-3 font-semibold">{employee.firstName}</td><td className="p-3">{employee.email}</td><td className="p-3">{count.newTask}</td><td className="p-3">{count.active}</td><td className="p-3">{count.completed}</td><td className="p-3">{count.failed}</td></tr>; })}</tbody></table>
        </div>
      </section>}

      {activeTab === 'employees' && <section className="mt-6 grid gap-6 lg:grid-cols-[350px_1fr]">
        <form onSubmit={saveEmployee} className="h-fit rounded-xl bg-[#202020] p-5">
          <h2 className="mb-4 text-xl font-bold">{editingEmployeeId !== null ? 'Edit Employee' : 'Add New Employee'}</h2>
          <div className="space-y-3">
            <Field label="Employee Name" value={employeeForm.firstName} onChange={(e) => setEmployeeForm({ ...employeeForm, firstName: e.target.value })} placeholder="Enter full name" />
            <Field label="Email" type="email" value={employeeForm.email} onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })} placeholder="employee@example.com" />
            <Field label="Password" type="text" value={employeeForm.password} onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })} placeholder="Set password" />
          </div>
          <button className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-3 font-bold text-black hover:bg-emerald-400">{editingEmployeeId !== null ? 'Save Employee' : 'Add Employee'}</button>
          {editingEmployeeId !== null && <button type="button" onClick={() => { setEmployeeForm(emptyEmployee); setEditingEmployeeId(null); }} className="mt-2 w-full rounded-lg bg-gray-700 px-4 py-2">Cancel Edit</button>}
        </form>
        <div className="rounded-xl bg-[#202020] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">All Employees ({employees.length})</h2><input value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} placeholder="Search employee..." className="rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-sm outline-none" /></div>
          <div className="space-y-3">{employees.filter((employee) => `${employee.firstName} ${employee.email}`.toLowerCase().includes(employeeSearch.toLowerCase())).map((employee) => <div key={employee.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-700 p-4"><div><p className="font-semibold">{employee.firstName}</p><p className="text-sm text-gray-400">{employee.email}</p><p className="text-xs text-gray-500">{(employee.tasks || []).length} tasks</p></div><div className="flex gap-2"><button onClick={() => editEmployee(employee)} className="rounded-md bg-blue-600 px-3 py-2 text-sm">Edit</button><button onClick={() => deleteEmployee(employee)} className="rounded-md bg-red-600 px-3 py-2 text-sm">Delete</button></div></div>)}</div>
        </div>
      </section>}

      {activeTab === 'tasks' && <section className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={saveTask} className="h-fit rounded-xl bg-[#202020] p-5">
          <h2 className="mb-4 text-xl font-bold">{editingTask ? 'Edit Task' : 'Create / Assign Task'}</h2>
          <div className="space-y-3">
            <label className="block text-sm text-gray-300">Assign To<select required disabled={Boolean(editingTask)} value={taskForm.employeeId} onChange={(e) => setTaskForm({ ...taskForm, employeeId: e.target.value })} className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white"><option value="">Select employee</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.firstName}</option>)}</select></label>
            <Field label="Task Title" value={taskForm.taskTitle} onChange={(e) => setTaskForm({ ...taskForm, taskTitle: e.target.value })} placeholder="Enter task title" />
            <label className="block text-sm text-gray-300">Description<textarea value={taskForm.taskDescription} onChange={(e) => setTaskForm({ ...taskForm, taskDescription: e.target.value })} rows="3" className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white outline-none focus:border-emerald-500" placeholder="Task details" /></label>
            <Field label="Due Date" type="date" value={taskForm.taskDate} onChange={(e) => setTaskForm({ ...taskForm, taskDate: e.target.value })} />
            <Field label="Category" value={taskForm.category} onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })} placeholder="Design, Development..." />
            <label className="block text-sm text-gray-300">Status<select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })} className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white">{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          </div>
          <button disabled={!employees.length} className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-3 font-bold text-black hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50">{editingTask ? 'Save Task' : 'Create Task'}</button>
          {editingTask && <button type="button" onClick={() => { setTaskForm(emptyTask); setEditingTask(null); }} className="mt-2 w-full rounded-lg bg-gray-700 px-4 py-2">Cancel Edit</button>}
          {!employees.length && <p className="mt-3 text-sm text-amber-300">Create an employee before assigning tasks.</p>}
        </form>
        <div className="rounded-xl bg-[#202020] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">All Tasks ({allTasks.length})</h2><input value={taskSearch} onChange={(e) => setTaskSearch(e.target.value)} placeholder="Search task or employee..." className="rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-sm outline-none" /></div>
          <div className="space-y-3">{allTasks.filter((task) => `${task.taskTitle} ${task.employeeName} ${task.category}`.toLowerCase().includes(taskSearch.toLowerCase())).map((task) => <div key={`${task.employeeId}-${task.taskIndex}`} className="rounded-lg border border-gray-700 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">{task.taskTitle}</p><p className="text-sm text-gray-400">Assigned to: {task.employeeName} · {task.category}</p><p className="mt-1 text-sm text-gray-400">Due: {task.taskDate} · Status: <span className="text-emerald-300">{statusLabels[getStatus(task)]}</span></p>{task.taskDescription && <p className="mt-2 text-sm text-gray-300">{task.taskDescription}</p>}</div><div className="flex gap-2"><button onClick={() => editTask(task)} className="rounded-md bg-blue-600 px-3 py-2 text-sm">Edit</button><button onClick={() => deleteTask(task)} className="rounded-md bg-red-600 px-3 py-2 text-sm">Delete</button></div></div></div>)}</div>
        </div>
      </section>}
    </main>
  );
};

export default AdminDashboard;
