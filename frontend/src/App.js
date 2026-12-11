
import React, { useEffect, useState } from 'react';
import api from './api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    employeeCode: '',
    department: '',
    designation: '',
    joiningDate: ''
  });

  const [taskForm, setTaskForm] = useState({
    employeeId: '',
    title: '',
    description: '',
    dueDate: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function login(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const { data } = await api.post('/auth/login', {
        email,
        password
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setUser(data.user);
      setToken(data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    }
  }

  async function signup(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/auth/register', {
        name,
        email,
        password
      });

      setSuccess('Account created successfully! Please sign in.');
      setIsSignup(false);
      setName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setStats(null);
    setTasks([]);
    setEmployees([]);
    setError('');
  }

  async function loadEmployeeDashboard() {
    try {
      const [taskResult, statsResult] = await Promise.all([
        api.get('/tasks'),
        api.get('/dashboard/stats').catch(() => ({ data: null }))
      ]);

      setTasks(taskResult.data);
      setStats(statsResult.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load onboarding data');
    }
  }

  async function loadHRDashboard() {
    try {
      const [employeeResult, taskResult, statsResult] = await Promise.all([
        api.get('/employees'),
        api.get('/tasks'),
        api.get('/dashboard/stats')
      ]);

      setEmployees(employeeResult.data);
      setTasks(taskResult.data);
      setStats(statsResult.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load HR dashboard');
    }
  }

  async function load() {
    if (user?.role === 'hr') {
      await loadHRDashboard();
    } else {
      await loadEmployeeDashboard();
    }
  }

  useEffect(() => {
    if (token && user) load();
    // eslint-disable-next-line
  }, [token, user?.role]);

  async function addEmployee(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/employees', employeeForm);

      setSuccess('Employee added successfully!');
      setEmployeeForm({
        name: '',
        email: '',
        employeeCode: '',
        department: '',
        designation: '',
        joiningDate: ''
      });

      await loadHRDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add employee');
    }
  }

  async function assignTask(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/tasks', taskForm);

      setSuccess('Onboarding task assigned successfully!');
      setTaskForm({
        employeeId: '',
        title: '',
        description: '',
        dueDate: ''
      });

      await loadHRDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not assign task');
    }
  }

  async function updateTaskStatus(task, status) {
    try {
      await api.patch(`/tasks/${task._id}`, { status });
      await load();
      setSuccess('Task status updated!');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update task');
    }
  }

  async function askAI(e) {
    e.preventDefault();
    setAnswer('Thinking...');
    setError('');

    try {
      const { data } = await api.post('/ai/chat', { question });
      setAnswer(data.answer || 'No answer returned.');
    } catch (err) {
      setAnswer(err.response?.data?.message || 'AI assistant unavailable.');
    }
  }

  async function completeTask(task) {
    await updateTaskStatus(task, 'completed');
  }

  function getEmployeeProgress(employeeId) {
    const employeeTasks = tasks.filter(
      task => String(task.employeeId?._id || task.employeeId) === String(employeeId)
    );

    if (!employeeTasks.length) return 0;

    const completed = employeeTasks.filter(
      task => task.status === 'completed'
    ).length;

    return Math.round((completed / employeeTasks.length) * 100);
  }

  if (!token || !user) {
    return (
      <main className="auth">
        <section className="panel login">
          <div className="eyebrow">PEOPLE OPERATIONS</div>

          <h1>{isSignup ? 'Create your account.' : 'Welcome aboard.'}</h1>

          <p className="muted">
            {isSignup
              ? 'Join your employee onboarding workspace.'
              : 'Sign in to continue your onboarding journey.'}
          </p>

          <form onSubmit={isSignup ? signup : login}>
            {isSignup && (
              <>
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </>
            )}

            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@company.com"
            />

            <label>Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />

            <button type="submit">
              {isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}

          <p className="hint">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account yet?"}
            {' '}
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setIsSignup(!isSignup);
                setError('');
                setSuccess('');
              }}
            >
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </section>
      </main>
    );
  }

  // HR ADMIN DASHBOARD
  if (user.role === 'hr') {
    return (
      <main className="shell">
        <header>
          <div>
            <div className="eyebrow">PEOPLE OPERATIONS / ADMIN</div>
            <h1>HR Dashboard</h1>
            <p className="muted">Welcome, {user.name}</p>
          </div>
          <button className="secondary" onClick={logout}>Sign out</button>
        </header>

        {error && <div className="error banner">{error}</div>}
        {success && <div className="success banner">{success}</div>}

        <section className="stats">
          <article className="panel">
            <span className="muted">Total employees</span>
            <strong>{stats?.employees ?? employees.length}</strong>
          </article>
          <article className="panel">
            <span className="muted">Total tasks</span>
            <strong>{stats?.tasks ?? tasks.length}</strong>
          </article>
          <article className="panel">
            <span className="muted">Completed tasks</span>
            <strong>{stats?.completedTasks ?? 0}</strong>
          </article>
          <article className="panel">
            <span className="muted">Pending tasks</span>
            <strong>{stats?.pendingTasks ?? 0}</strong>
          </article>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <div className="eyebrow">EMPLOYEE MANAGEMENT</div>
              <h2>Add New Employee</h2>
            </div>
          </div>

          <form className="hr-form" onSubmit={addEmployee}>
            <label>Full Name</label>
            <input
              required
              value={employeeForm.name}
              onChange={e => setEmployeeForm({
                ...employeeForm, name: e.target.value
              })}
              placeholder="Employee name"
            />

            <label>Email</label>
            <input
              type="email"
              required
              value={employeeForm.email}
              onChange={e => setEmployeeForm({
                ...employeeForm, email: e.target.value
              })}
              placeholder="employee@company.com"
            />

            <label>Employee Code</label>
            <input
              required
              value={employeeForm.employeeCode}
              onChange={e => setEmployeeForm({
                ...employeeForm, employeeCode: e.target.value
              })}
              placeholder="EMP001"
            />

            <label>Department</label>
            <input
              required
              value={employeeForm.department}
              onChange={e => setEmployeeForm({
                ...employeeForm, department: e.target.value
              })}
              placeholder="e.g. Engineering"
            />

            <label>Designation</label>
            <input
              required
              value={employeeForm.designation}
              onChange={e => setEmployeeForm({
                ...employeeForm, designation: e.target.value
              })}
              placeholder="e.g. Software Developer"
            />

            <label>Joining Date</label>
            <input
              type="date"
              required
              value={employeeForm.joiningDate}
              onChange={e => setEmployeeForm({
                ...employeeForm, joiningDate: e.target.value
              })}
            />

            <button type="submit">Add Employee</button>
          </form>
          <p className="muted">
            Note: The backend currently creates a random password for a new
            employee account. Login credentials need a separate setup before
            the employee can sign in.
          </p>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <div className="eyebrow">TASK MANAGEMENT</div>
              <h2>Assign Onboarding Task</h2>
            </div>
          </div>

          <form className="hr-form" onSubmit={assignTask}>
            <label>Select Employee</label>
            <select
              required
              value={taskForm.employeeId}
              onChange={e => setTaskForm({
                ...taskForm, employeeId: e.target.value
              })}
            >
              <option value="">Choose an employee</option>
              {employees.map(employee => (
                <option key={employee._id} value={employee._id}>
                  {employee.userId?.name || 'Employee'} - {employee.employeeCode}
                </option>
              ))}
            </select>

            <label>Task Title</label>
            <input
              required
              maxLength="120"
              value={taskForm.title}
              onChange={e => setTaskForm({
                ...taskForm, title: e.target.value
              })}
              placeholder="e.g. Submit identity documents"
            />

            <label>Description</label>
            <textarea
              maxLength="1000"
              value={taskForm.description}
              onChange={e => setTaskForm({
                ...taskForm, description: e.target.value
              })}
              placeholder="Task instructions"
            />

            <label>Due Date</label>
            <input
              type="date"
              value={taskForm.dueDate}
              onChange={e => setTaskForm({
                ...taskForm, dueDate: e.target.value
              })}
            />

            <button type="submit" disabled={!employees.length}>
              Assign Task
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <div className="eyebrow">WORKFORCE</div>
              <h2>Employee Progress</h2>
            </div>
            <button className="secondary" onClick={load}>Refresh</button>
          </div>

          {employees.length ? (
            <div className="table-wrap">
              <table className="hr-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Code</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(employee => (
                    <tr key={employee._id}>
                      <td>
                        <strong>{employee.userId?.name || 'Unknown'}</strong>
                        <br />
                        <span className="muted">
                          {employee.userId?.email || ''}
                        </span>
                      </td>
                      <td>{employee.employeeCode}</td>
                      <td>{employee.department}</td>
                      <td>{employee.designation}</td>
                      <td>
                        <strong>{getEmployeeProgress(employee._id)}%</strong>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${getEmployeeProgress(employee._id)}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No employees added yet.</p>
          )}
        </section>

        <section className="panel">
          <div className="eyebrow">ONBOARDING CHECKLIST</div>
          <h2>All Assigned Tasks</h2>

          {tasks.length ? tasks.map(task => (
            <div className="task" key={task._id}>
              <div>
                <strong>{task.title}</strong>
                <p className="muted">
                  {task.employeeId?.userId?.name || 'Employee'} ·{' '}
                  {task.description || 'No description'}
                </p>
                <span className={`status status-${task.status}`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>
              <select
                value={task.status}
                onChange={e => updateTaskStatus(task, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )) : (
            <p className="muted">No tasks assigned yet.</p>
          )}
        </section>

        <footer>Employee Onboarding Assistant · HR Portal</footer>
      </main>
    );
  }

  // EMPLOYEE DASHBOARD
  return (
    <main className="shell">
      <header>
        <div>
          <div className="eyebrow">EMPLOYEE EXPERIENCE</div>
          <h1>Onboarding workspace</h1>
          <p className="muted">Welcome, {user.name}</p>
        </div>
        <button className="secondary" onClick={logout}>Sign out</button>
      </header>

      {error && <div className="error banner">{error}</div>}

      <section className="stats">
        <article className="panel">
          <span className="muted">Employees</span>
          <strong>{stats?.employees ?? '—'}</strong>
        </article>
        <article className="panel">
          <span className="muted">Total tasks</span>
          <strong>{tasks.length}</strong>
        </article>
        <article className="panel">
          <span className="muted">Completed tasks</span>
          <strong>{tasks.filter(t => t.status === 'completed').length}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <div className="eyebrow">YOUR CHECKLIST</div>
            <h2>Onboarding tasks</h2>
          </div>
          <button className="secondary" onClick={load}>Refresh</button>
        </div>

        {tasks.length ? tasks.map(t => (
          <div className="task" key={t._id}>
            <div>
              <strong>{t.title}</strong>
              <p className="muted">
                {t.description || 'No additional details'} ·{' '}
                {t.status.replace('_', ' ')}
              </p>
            </div>
            {t.status !== 'completed' && (
              <button className="small" onClick={() => completeTask(t)}>
                Mark complete
              </button>
            )}
          </div>
        )) : (
          <p className="muted">
            No tasks assigned yet. Ask HR to add your onboarding checklist.
          </p>
        )}
      </section>

      <section className="panel">
        <div className="eyebrow">HANDBOOK KNOWLEDGE</div>
        <h2>Ask the onboarding assistant</h2>
        <p className="muted">
          Get answers from your organization's uploaded onboarding guides.
        </p>

        <form className="chat" onSubmit={askAI}>
          <input
            required
            maxLength="1000"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="e.g. Which documents should I submit?"
          />
          <button>Ask AI</button>
        </form>

        {answer && <div className="answer">{answer}</div>}
      </section>

      <footer>Employee Onboarding Assistant</footer>
    </main>
  );
}
