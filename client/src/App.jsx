import React from 'react';
import { Activity, Dumbbell, ShieldCheck } from 'lucide-react';
import AdminPortal from './pages/AdminPortal.jsx';
import GymGoerPortal from './pages/GymGoerPortal.jsx';
import { fallback, useApi } from './lib/gymData.js';

export default function App() {
  const dashboard = useApi('/dashboard', fallback.dashboard);
  const members = useApi('/members', fallback.members);
  const classes = useApi('/classes', fallback.classes);
  const trainers = useApi('/trainers', fallback.trainers);
  const equipment = useApi('/equipment', fallback.equipment);
  const notifications = useApi('/notifications', fallback.notifications);
  const [currentMember, setCurrentMember] = React.useState(fallback.members[0]);
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const syncPath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  const usingFallback = [dashboard, members, classes, trainers, equipment, notifications].some((item) => item.usingFallback);

  function navigate(nextPath) {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
    }
  }

  function addMember(member) {
    const nextMember = {
      ...member,
      id: member.id || crypto.randomUUID(),
      member_code: member.member_code || member.memberCode,
      plan_name: member.plan_name || 'New enrollment',
      status: member.status || 'active'
    };

    members.setData((items) => [nextMember, ...items]);
    setCurrentMember(nextMember);
  }

  function addClass(gymClass) {
    classes.setData((items) => [{ ...gymClass, id: gymClass.id || crypto.randomUUID(), booked_count: 0, status: 'scheduled' }, ...items]);
  }

  function addTrainer(trainer) {
    trainers.setData((items) => [{ ...trainer, id: trainer.id || crypto.randomUUID(), assigned_members: 0, class_count: 0, active: true }, ...items]);
  }

  if (path === '/admin') {
    return (
      <AdminPortal
        dashboard={dashboard}
        members={members}
        classes={classes}
        trainers={trainers}
        equipment={equipment}
        notifications={notifications}
        onMemberCreated={addMember}
        onClassCreated={addClass}
        onTrainerCreated={addTrainer}
        onNavigateGoer={() => navigate('/gym-goer')}
      />
    );
  }

  if (path === '/gym-goer') {
    return (
      <GymGoerPortal
        classes={classes}
        currentMember={currentMember}
        onMemberRegistered={addMember}
        onSelectMember={setCurrentMember}
        onNavigateAdmin={() => navigate('/admin')}
      />
    );
  }

  return (
    <main className="entry-screen">
      <section className="entry-hero">
        <div>
          <p className="eyebrow">Separate portals</p>
          <h1>Smart Gym</h1>
          <p className="entry-copy">Open the member portal or the admin console. Each screen is isolated and backed by the same API/data layer.</p>
        </div>
        {usingFallback && <span className="api-pill">Demo data</span>}
      </section>

      <div className="entry-grid">
        <button className="entry-card" type="button" onClick={() => navigate('/gym-goer')}>
          <div className="entry-icon"><Dumbbell size={26} /></div>
          <div>
            <strong>Gym-Goer Portal</strong>
            <span>Register, login, browse classes, and book sessions.</span>
          </div>
          <span className="entry-action"><Activity size={18} />Open member view</span>
        </button>

        <button className="entry-card" type="button" onClick={() => navigate('/admin')}>
          <div className="entry-icon"><ShieldCheck size={26} /></div>
          <div>
            <strong>Admin Console</strong>
            <span>Track members, trainers, classes, equipment, and alerts.</span>
          </div>
          <span className="entry-action"><ShieldCheck size={18} />Open admin view</span>
        </button>
      </div>
    </main>
  );
}