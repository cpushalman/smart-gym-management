import React from 'react';
import { CalendarCheck, HeartPulse, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { apiPost, formatDateTime } from '../lib/gymData.js';
import { Panel, SectionTitle, StatusBadge } from '../components/Common.jsx';

export default function GymGoerPortal({ classes, currentMember, onMemberRegistered, onSelectMember, onNavigateAdmin }) {
  const [enrolledIds, setEnrolledIds] = React.useState(new Set(['14141414-1414-1414-1414-141414141414']));
  const [message, setMessage] = React.useState('');

  async function enroll(gymClass) {
    setMessage('');

    try {
      if (currentMember?.id && !String(currentMember.id).startsWith('demo')) {
        await apiPost(`/classes/${gymClass.id}/bookings`, { memberId: currentMember.id });
      }

      setEnrolledIds((ids) => new Set([...ids, gymClass.id]));
      setMessage(`${currentMember?.name || 'Member'} enrolled in ${gymClass.name}.`);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="shell portal-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <HeartPulse size={22} />
          </div>
          <div>
            <strong>Smart Gym</strong>
            <span>Gym-Goer Portal</span>
          </div>
        </div>
        <nav className="nav">
          <a href="#goer-auth"><LogIn size={18} />Register/Login</a>
          <a href="#available-classes"><CalendarCheck size={18} />Classes</a>
          <a href="#my-plan"><HeartPulse size={18} />My Plan</a>
          <button className="nav-link-button" type="button" onClick={onNavigateAdmin}>
            <ShieldCheck size={18} />Open Admin
          </button>
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Member experience</p>
            <h1>Gym-Goer Portal</h1>
          </div>
          <div className="top-actions">
            <button type="button" onClick={onNavigateAdmin}>
              <ShieldCheck size={18} />Admin Console
            </button>
          </div>
        </header>

        <section id="goer-auth" className="goer-hero">
          <div className="hero-copy">
            <p className="eyebrow">Register, login, book, train</p>
            <h2>Members can join the gym, log in, browse class details, inspect trainers, and enroll in open slots.</h2>
            <div className="member-chip">
              <img src={currentMember?.avatar_url || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=300&q=80'} alt="" />
              <div>
                <strong>{currentMember?.name || 'Guest Member'}</strong>
                <span>{currentMember?.plan_name || 'No active membership selected'}</span>
              </div>
            </div>
          </div>
          <AuthPanel onMemberRegistered={onMemberRegistered} onSelectMember={onSelectMember} />
        </section>

        <section id="available-classes" className="band">
          <SectionTitle eyebrow="Available class enrollment" title="Classes show trainer info, schedule, room, capacity, duration, and booking state." />
          {message && <div className="inline-message">{message}</div>}
          <div className="goer-class-grid">
            {classes.data.map((gymClass) => (
              <article className="goer-class" key={gymClass.id}>
                <div className="class-time">
                  <CalendarCheck size={18} />
                  <strong>{formatDateTime(gymClass.scheduled_at)}</strong>
                </div>
                <h3>{gymClass.name}</h3>
                <p>{gymClass.description || 'Trainer-led class with structured warm-up, coaching, and cooldown.'}</p>
                <dl>
                  <div><dt>Trainer</dt><dd>{gymClass.trainer_name}</dd></div>
                  <div><dt>Speciality</dt><dd>{gymClass.trainer_specializations || 'General fitness'}</dd></div>
                  <div><dt>Room</dt><dd>{gymClass.room}</dd></div>
                  <div><dt>Duration</dt><dd>{gymClass.duration_min} min</dd></div>
                  <div><dt>Slots</dt><dd>{gymClass.booked_count}/{gymClass.capacity}</dd></div>
                </dl>
                <button type="button" disabled={enrolledIds.has(gymClass.id)} onClick={() => enroll(gymClass)}>
                  {enrolledIds.has(gymClass.id) ? 'Enrolled' : gymClass.booked_count >= gymClass.capacity ? 'Join Waitlist' : 'Enroll Now'}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="my-plan" className="section-grid">
          <Panel title="My Membership And Activity">
            <div className="profile-strip">
              <StatusBadge value={currentMember?.status || 'trial'} />
              <strong>{currentMember?.member_code || 'New member'}</strong>
              <span>Plan ends {currentMember?.membership_ends_at ? new Date(currentMember.membership_ends_at).toLocaleDateString() : 'after enrollment'}</span>
            </div>
            <div className="feature-list">
              <span>View invoices and renewal due dates</span>
              <span>See enrolled and waitlisted classes</span>
              <span>Receive trainer notes and diet/workout plans</span>
              <span>Track attendance and check-in history</span>
            </div>
          </Panel>

          <Panel title="Trainer Schedule Preview">
            <div className="stack-list">
              {classes.data.map((gymClass) => (
                <div className="notice" key={`schedule-${gymClass.id}`}>
                  <HeartPulse size={18} />
                  <div>
                    <strong>{gymClass.trainer_name} - {gymClass.name}</strong>
                    <span>{formatDateTime(gymClass.scheduled_at)} - {gymClass.room}</span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </section>
      </section>
    </main>
  );
}

function AuthPanel({ onMemberRegistered, onSelectMember }) {
  const [tab, setTab] = React.useState('register');
  const [form, setForm] = React.useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    memberCode: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
    emergencyContact: ''
  });
  const [message, setMessage] = React.useState('');

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage('');

    try {
      const path = tab === 'register' ? '/auth/register' : '/auth/login';
      const payload = tab === 'register' ? form : { email: form.email, password: form.password };
      const result = await apiPost(path, payload);
      const member = result.member || result.user;

      if (tab === 'register') onMemberRegistered(member);
      onSelectMember(member);
      setMessage(tab === 'register' ? 'Registration complete.' : 'Login successful.');
    } catch {
      const demoMember = {
        ...form,
        id: `demo-${Date.now()}`,
        member_code: form.memberCode,
        status: 'active',
        plan_name: 'Starter Access'
      };

      if (tab === 'register') onMemberRegistered(demoMember);
      onSelectMember(demoMember);
      setMessage('Saved in demo mode. Connect PostgreSQL for permanent login.');
    }
  }

  return (
    <article className="auth-panel">
      <div className="tabs">
        <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => setTab('register')}>Register</button>
        <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => setTab('login')}>Login</button>
      </div>
      <form onSubmit={submit}>
        {tab === 'register' && (
          <>
            <label>Name<input value={form.name} onChange={(event) => update('name', event.target.value)} required /></label>
            <label>Phone<input value={form.phone} onChange={(event) => update('phone', event.target.value)} required /></label>
            <label>Member Code<input value={form.memberCode} onChange={(event) => update('memberCode', event.target.value)} required /></label>
            <label>Emergency Contact<input value={form.emergencyContact} onChange={(event) => update('emergencyContact', event.target.value)} /></label>
          </>
        )}
        <label>Email<input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required /></label>
        <label>Password<input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} required /></label>
        <button type="submit">{tab === 'register' ? <UserPlus size={18} /> : <LogIn size={18} />}{tab === 'register' ? 'Create Account' : 'Login'}</button>
      </form>
      {message && <span className="form-message">{message}</span>}
    </article>
  );
}