import React from 'react';
import { Activity, Bell, CalendarCheck, Dumbbell, Gauge, HeartPulse, ShieldCheck, Users, Wrench } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { apiPost, formatCurrency, formatDateTime } from '../lib/gymData.js';
import { Panel, StatusBadge } from '../components/Common.jsx';

export default function AdminPortal({ dashboard, members, classes, trainers, equipment, notifications, onMemberCreated, onClassCreated, onTrainerCreated, onNavigateGoer }) {
  return (
    <main className="shell portal-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Gauge size={22} />
          </div>
          <div>
            <strong>Smart Gym</strong>
            <span>Admin Console</span>
          </div>
        </div>
        <nav className="nav">
          <a href="#dashboard"><Gauge size={18} />Dashboard</a>
          <a href="#admin-classes"><CalendarCheck size={18} />Classes</a>
          <a href="#admin-members"><Users size={18} />Members</a>
          <a href="#admin-trainers"><HeartPulse size={18} />Trainers</a>
          <a href="#equipment"><Wrench size={18} />Equipment</a>
          <a href="#roles"><ShieldCheck size={18} />RBAC</a>
          <button className="nav-link-button" type="button" onClick={onNavigateGoer}>
            <Activity size={18} />Open Gym-Goer
          </button>
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Live gym command center</p>
            <h1>Smart Gym Admin Management</h1>
          </div>
          <div className="top-actions">
            <button type="button" onClick={onNavigateGoer}>
              <Activity size={18} />Gym-Goer Portal
            </button>
            <button className="icon-button" type="button" aria-label="Notifications"><Bell size={18} /></button>
          </div>
        </header>

        <section id="dashboard" className="band">
          <MetricGrid summary={dashboard.data.summary} />
          <div className="analytics-grid">
            <Panel title="Revenue Trend" loading={dashboard.loading}>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={dashboard.data.revenue}>
                  <defs>
                    <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00916e" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#00916e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" />
                  <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Area type="monotone" dataKey="revenue" stroke="#00916e" fill="url(#revenue)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </Panel>
            <Panel title="Attendance This Week" loading={dashboard.loading}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={dashboard.data.attendance}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#e05263" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          </div>
          <Panel title="Class Popularity" loading={dashboard.loading}>
            <div className="stack-list">
              {dashboard.data.classPopularity?.map((item) => (
                <div className="progress-line" key={item.label}>
                  <div>
                    <strong>{item.label}</strong>
                    <span>{item.bookings}/{item.capacity} booked</span>
                  </div>
                  <meter min="0" max={item.capacity} value={item.bookings} />
                </div>
              ))}
            </div>
          </Panel>
        </section>

        <section id="admin-classes" className="admin-grid">
          <AdminClassForm trainers={trainers.data} onClassCreated={onClassCreated} />
          <Panel title="Class Management" loading={classes.loading}>
            <div className="class-grid">
              {classes.data.map((gymClass) => (
                <article className="class-card" key={gymClass.id}>
                  <div>
                    <p>{formatDateTime(gymClass.scheduled_at)}</p>
                    <h3>{gymClass.name}</h3>
                    <span>{gymClass.trainer_name} - {gymClass.room} - {gymClass.duration_min} min</span>
                  </div>
                  <strong>{gymClass.booked_count}/{gymClass.capacity}</strong>
                </article>
              ))}
            </div>
          </Panel>
        </section>

        <section id="admin-members" className="admin-grid">
          <AdminMemberForm onMemberCreated={onMemberCreated} />
          <Panel title="Member Management" loading={members.loading}>
            <div className="table">
              {members.data.map((member) => (
                <div className="table-row" key={member.id}>
                  <img src={member.avatar_url || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=300&q=80'} alt="" />
                  <div>
                    <strong>{member.name}</strong>
                    <span>{member.member_code} - {member.phone}</span>
                  </div>
                  <div>
                    <strong>{member.plan_name || 'No plan'}</strong>
                    <span>Ends {member.membership_ends_at ? new Date(member.membership_ends_at).toLocaleDateString() : 'not set'}</span>
                  </div>
                  <StatusBadge value={member.status} />
                </div>
              ))}
            </div>
          </Panel>
        </section>

        <section id="admin-trainers" className="admin-grid">
          <AdminTrainerForm onTrainerCreated={onTrainerCreated} />
          <Panel title="Trainer Management" loading={trainers.loading}>
            <div className="trainer-list">
              {trainers.data.map((trainer) => (
                <article className="trainer-row" key={trainer.id}>
                  <img src={trainer.avatar_url || 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=300&q=80'} alt="" />
                  <div>
                    <h3>{trainer.name}</h3>
                    <span>{trainer.specializations}</span>
                  </div>
                  <strong>{trainer.assigned_members || 0} members</strong>
                  <strong>{trainer.class_count || 0} classes</strong>
                </article>
              ))}
            </div>
          </Panel>
        </section>

        <section id="equipment" className="section-grid">
          <Panel title="Equipment Watchlist" loading={equipment.loading}>
            <div className="stack-list">
              {equipment.data.map((item) => (
                <div className="equipment-line" key={item.id}>
                  <Dumbbell size={18} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.category} - {item.location} - Due {item.next_maintenance_due || 'not set'}</span>
                  </div>
                  <StatusBadge value={item.status} />
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Alerts And Notifications" loading={notifications.loading}>
            <div className="stack-list">
              {notifications.data.map((notice) => (
                <div className="notice" key={notice.id}>
                  <Bell size={18} />
                  <div>
                    <strong>{notice.type.replaceAll('_', ' ')}</strong>
                    <span>{notice.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </section>

        <section id="roles" className="rbac-band">
          <div>
            <p className="eyebrow">Role-based access</p>
            <h2>Admin, trainer, receptionist, and member workflows stay separated.</h2>
          </div>
          <div className="role-grid">
            {[
              ['Admin', 'Full system control, analytics, staff, billing, plans, equipment.'],
              ['Trainer', 'Assigned members, workout plans, diet plans, classes, rosters.'],
              ['Receptionist', 'Registration, check-ins, renewals, invoices, class booking help.'],
              ['Member', 'Profile, membership status, bookings, invoices, plans, alerts.']
            ].map(([title, body]) => (
              <article className="role-card" key={title}>
                <ShieldCheck size={20} />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

function MetricGrid({ summary }) {
  const items = [
    ['Active Members', summary.active_members, Users],
    ['Monthly Revenue', formatCurrency(summary.revenue_this_month), Activity],
    ['Check-ins Today', summary.checkins_today, CalendarCheck],
    ['Classes Today', summary.classes_today, HeartPulse],
    ['Active Trainers', summary.active_trainers, HeartPulse],
    ['Maintenance', summary.equipment_in_maintenance, Wrench]
  ];

  return (
    <div className="metric-grid">
      {items.map(([label, value, Icon]) => (
        <article className="metric" key={label}>
          <Icon size={20} />
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  );
}

function AdminClassForm({ trainers, onClassCreated }) {
  const [form, setForm] = React.useState({
    name: '',
    description: '',
    trainerId: trainers[0]?.id || '',
    trainer_name: trainers[0]?.name || 'Assigned trainer',
    room: 'Studio A',
    capacity: 20,
    scheduledAt: '2026-05-05T07:00',
    durationMin: 50
  });
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    if (!form.trainerId && trainers[0]?.id) {
      setForm((current) => ({ ...current, trainerId: trainers[0].id, trainer_name: trainers[0].name }));
    }
  }, [trainers, form.trainerId]);

  async function submit(event) {
    event.preventDefault();
    setMessage('');

    const trainer = trainers.find((item) => item.id === form.trainerId);
    const payload = {
      name: form.name,
      description: form.description,
      trainerId: form.trainerId,
      room: form.room,
      capacity: Number(form.capacity),
      scheduledAt: form.scheduledAt,
      durationMin: Number(form.durationMin),
      trainer_name: trainer?.name || form.trainer_name,
      trainer_specializations: trainer?.specializations
    };

    try {
      const created = await apiPost('/classes', payload);
      onClassCreated(created);
      setMessage('Class added.');
    } catch {
      onClassCreated({ ...payload, scheduled_at: payload.scheduledAt, booked_count: 0 });
      setMessage('Class added in demo mode.');
    }
  }

  return (
    <Panel title="Add Class">
      <form className="admin-form" onSubmit={submit}>
        <label>Class Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
        <label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label>
        <label>Trainer
          <select value={form.trainerId} onChange={(event) => {
            const selected = trainers.find((item) => item.id === event.target.value);
            setForm({ ...form, trainerId: event.target.value, trainer_name: selected?.name || '' });
          }}>
            {trainers.map((trainer) => <option value={trainer.id} key={trainer.id}>{trainer.name}</option>)}
          </select>
        </label>
        <label>Room<input value={form.room} onChange={(event) => setForm({ ...form, room: event.target.value })} required /></label>
        <label>Capacity<input type="number" min="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} required /></label>
        <label>Schedule<input type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} required /></label>
        <label>Duration<input type="number" min="15" value={form.durationMin} onChange={(event) => setForm({ ...form, durationMin: event.target.value })} required /></label>
        <button type="submit"><CalendarCheck size={18} />Add Class</button>
        {message && <span className="form-message">{message}</span>}
      </form>
    </Panel>
  );
}

function AdminMemberForm({ onMemberCreated }) {
  const [form, setForm] = React.useState({
    name: '',
    email: '',
    phone: '',
    memberCode: `SG-${Date.now().toString().slice(-4)}`,
    emergencyContact: ''
  });
  const [message, setMessage] = React.useState('');

  async function submit(event) {
    event.preventDefault();
    setMessage('');

    try {
      const created = await apiPost('/members', form);
      onMemberCreated({
        ...created,
        name: created.user?.name || form.name,
        email: created.user?.email || form.email
      });
      setMessage('Member added.');
    } catch {
      onMemberCreated({
        ...form,
        id: crypto.randomUUID(),
        member_code: form.memberCode,
        status: 'active',
        plan_name: 'Front desk enrollment'
      });
      setMessage('Member added in demo mode.');
    }
  }

  return (
    <Panel title="Add Member">
      <form className="admin-form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
        <label>Member Code<input value={form.memberCode} onChange={(event) => setForm({ ...form, memberCode: event.target.value })} required /></label>
        <label>Emergency Contact<input value={form.emergencyContact} onChange={(event) => setForm({ ...form, emergencyContact: event.target.value })} /></label>
        <button type="submit"><Users size={18} />Add Member</button>
        {message && <span className="form-message">{message}</span>}
      </form>
    </Panel>
  );
}

function AdminTrainerForm({ onTrainerCreated }) {
  const [form, setForm] = React.useState({
    name: '',
    email: '',
    phone: '',
    specializations: '',
    bio: '',
    hourlyRate: 1000
  });
  const [message, setMessage] = React.useState('');

  async function submit(event) {
    event.preventDefault();
    setMessage('');

    try {
      const created = await apiPost('/trainers', form);
      onTrainerCreated(created);
      setMessage('Trainer added.');
    } catch {
      onTrainerCreated({
        ...form,
        id: crypto.randomUUID(),
        active: true,
        assigned_members: 0,
        class_count: 0
      });
      setMessage('Trainer added in demo mode.');
    }
  }

  return (
    <Panel title="Add Trainer">
      <form className="admin-form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
        <label>Specializations<input value={form.specializations} onChange={(event) => setForm({ ...form, specializations: event.target.value })} required /></label>
        <label>Bio<textarea value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} /></label>
        <label>Hourly Rate<input type="number" min="0" value={form.hourlyRate} onChange={(event) => setForm({ ...form, hourlyRate: event.target.value })} /></label>
        <button type="submit"><HeartPulse size={18} />Add Trainer</button>
        {message && <span className="form-message">{message}</span>}
      </form>
    </Panel>
  );
}