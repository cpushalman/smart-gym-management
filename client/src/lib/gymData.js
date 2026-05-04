import React from 'react';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const fallback = {
  dashboard: {
    summary: {
      active_members: 284,
      active_trainers: 12,
      checkins_today: 96,
      revenue_this_month: 482650,
      classes_today: 8,
      equipment_in_maintenance: 3
    },
    revenue: [
      { label: 'Dec 2025', revenue: 312000 },
      { label: 'Jan 2026', revenue: 356000 },
      { label: 'Feb 2026', revenue: 389500 },
      { label: 'Mar 2026', revenue: 421800 },
      { label: 'Apr 2026', revenue: 455200 },
      { label: 'May 2026', revenue: 482650 }
    ],
    attendance: [
      { label: 'Mon', visits: 122 },
      { label: 'Tue', visits: 104 },
      { label: 'Wed', visits: 137 },
      { label: 'Thu', visits: 118 },
      { label: 'Fri', visits: 151 },
      { label: 'Sat', visits: 173 }
    ],
    classPopularity: [
      { label: 'HIIT Engine', bookings: 42, capacity: 48 },
      { label: 'Morning Strength', bookings: 39, capacity: 45 },
      { label: 'Mobility Flow', bookings: 31, capacity: 36 },
      { label: 'Spin Burn', bookings: 29, capacity: 30 }
    ]
  },
  members: [
    {
      id: '55555555-5555-5555-5555-555555555555',
      name: 'Kabir Shah',
      email: 'kabir.member@smartgym.test',
      member_code: 'SG-1001',
      phone: '+91 98765 10001',
      status: 'active',
      plan_name: 'Quarterly Plus',
      membership_ends_at: '2026-07-10',
      avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80'
    },
    {
      id: '66666666-6666-6666-6666-666666666666',
      name: 'Nisha Iyer',
      email: 'nisha.member@smartgym.test',
      member_code: 'SG-1002',
      phone: '+91 98765 10002',
      status: 'active',
      plan_name: 'Monthly Flex',
      membership_ends_at: '2026-05-15',
      avatar_url: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80'
    }
  ],
  classes: [
    {
      id: '14141414-1414-1414-1414-141414141414',
      name: 'Morning Strength',
      description: 'Compound strength class with guided form checks.',
      trainer_name: 'Maya Rao',
      trainer_specializations: 'Strength training, HIIT, mobility',
      trainer_bio: 'Certified trainer focused on sustainable strength and posture.',
      room: 'Studio A',
      capacity: 18,
      booked_count: 15,
      scheduled_at: '2026-05-04T07:00:00+05:30',
      duration_min: 50,
      status: 'scheduled'
    },
    {
      id: '15151515-1515-1515-1515-151515151515',
      name: 'HIIT Engine',
      description: 'High intensity conditioning with scalable stations.',
      trainer_name: 'Maya Rao',
      trainer_specializations: 'Strength training, HIIT, mobility',
      trainer_bio: 'Certified trainer focused on sustainable strength and posture.',
      room: 'Studio B',
      capacity: 16,
      booked_count: 16,
      scheduled_at: '2026-05-04T18:00:00+05:30',
      duration_min: 45,
      status: 'scheduled'
    }
  ],
  trainers: [
    {
      id: '77777777-7777-7777-7777-777777777777',
      name: 'Maya Rao',
      email: 'maya.trainer@smartgym.test',
      phone: '+91 98765 30001',
      specializations: 'Strength training, HIIT, mobility',
      bio: 'Certified trainer focused on sustainable strength and posture.',
      assigned_members: 28,
      class_count: 9,
      active: true,
      avatar_url: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=300&q=80'
    }
  ],
  equipment: [
    { id: '1', name: 'Technogym Treadmill T1', category: 'Cardio', status: 'available', location: 'Cardio Zone', next_maintenance_due: '2026-07-12' },
    { id: '2', name: 'Olympic Squat Rack', category: 'Strength', status: 'available', location: 'Strength Floor', next_maintenance_due: '2026-06-18' },
    { id: '3', name: 'Spin Bike SB9', category: 'Cycling', status: 'maintenance', location: 'Studio B', next_maintenance_due: '2026-05-05' }
  ],
  notifications: [
    { id: '1', type: 'membership_expiry', message: 'Nisha Iyer plan expires in 12 days.', read: false },
    { id: '2', type: 'class_reminder', message: 'Morning Strength roster is almost full.', read: false }
  ]
};

export function useApi(path, fallbackData) {
  const [data, setData] = React.useState(fallbackData);
  const [loading, setLoading] = React.useState(true);
  const [usingFallback, setUsingFallback] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    fetch(`${API_URL}${path}`)
      .then((response) => {
        if (!response.ok) throw new Error('API unavailable');
        return response.json();
      })
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path]);

  return { data, setData, loading, usingFallback };
}

export async function apiPost(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || 'Request failed');
  }

  return response.json();
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}