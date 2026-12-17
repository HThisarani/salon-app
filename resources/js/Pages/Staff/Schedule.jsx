import { Head, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { serviceIcon } from '@/lib/salon';

const colors = { pending: '#f59e0b', confirmed: '#3b82f6', completed: '#10b981', cancelled: '#9ca3af' };
const badge = {
    pending: 'bg-amber-100 text-amber-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-200 text-gray-600',
};

function Stat({ label, value, icon, className }) {
    return (
        <div className={'stat ' + className}>
            <p className="text-sm text-white/90">{icon} {label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
        </div>
    );
}

export default function Schedule({ stylist, date, appointments, stats }) {
    const setStatus = (id, status) => {
        router.patch(route('staff.appointments.update', id), { status }, { preserveScroll: true });
    };

    const changeDate = (value) => {
        router.get(route('staff.dashboard'), { date: value }, { preserveState: true, replace: true });
    };

    return (
        <SalonLayout>
            <Head title="My schedule" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Hello, {stylist.name} 👋</h1>
                <div className="gold-line" />
                <p className="mt-3 text-white/90">Here is your schedule</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <Stat className="stat-1" icon="📅" label="Appointments today" value={stats.today} />
                <Stat className="stat-3" icon="⏭" label="Upcoming" value={stats.upcoming} />
                <Stat className="stat-4" icon="✅" label="Completed this month" value={stats.completed_month} />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
                <h2 className="section-title">Schedule for</h2>
                <input type="date" className="field !w-auto" value={date} onChange={(e) => changeDate(e.target.value)} />
                <button onClick={() => changeDate(new Date().toISOString().slice(0, 10))} className="text-sm font-medium text-pink-600 hover:underline">
                    Today
                </button>
            </div>

            {appointments.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">No appointments on this day. 🌸</p>
            ) : (
                <div className="mt-4 space-y-4">
                    {appointments.map((a) => (
                        <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-4" style={{ '--accent': colors[a.status] }}>
                            <div className="flex items-center gap-4">
                                <div className="icon-bubble">{serviceIcon(a.service)}</div>
                                <div>
                                    <p className="font-bold text-gray-900">{a.time} · {a.service}</p>
                                    <p className="text-sm text-gray-600">👤 {a.customer}</p>
                                    {a.notes && <p className="text-xs text-gray-500">Note: {a.notes}</p>}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <span className={'badge capitalize ' + badge[a.status]}>{a.status}</span>
                                {a.status === 'pending' && (
                                    <button onClick={() => setStatus(a.id, 'confirmed')} className="btn-outline">Confirm</button>
                                )}
                                {(a.status === 'pending' || a.status === 'confirmed') && (
                                    <button onClick={() => setStatus(a.id, 'completed')} className="btn-grad !px-4 !py-1.5 text-sm">Mark done</button>
                                )}
                                {(a.status === 'pending' || a.status === 'confirmed') && (
                                    <button
                                        onClick={() => confirm('Cancel this appointment?') && setStatus(a.id, 'cancelled')}
                                        className="text-sm font-medium text-red-600 hover:underline"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </SalonLayout>
    );
}