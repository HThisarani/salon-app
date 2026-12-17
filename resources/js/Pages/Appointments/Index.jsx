import { Head, Link, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { serviceIcon } from '@/lib/salon';

const statusStyles = {
    pending: { badge: 'bg-amber-100 text-amber-800', color: '#f59e0b' },
    confirmed: { badge: 'bg-blue-100 text-blue-800', color: '#3b82f6' },
    completed: { badge: 'bg-green-100 text-green-800', color: '#10b981' },
    cancelled: { badge: 'bg-gray-200 text-gray-600', color: '#9ca3af' },
};

export default function Index({ appointments }) {
    const cancel = (id) => {
        if (confirm('Cancel this appointment?')) {
            router.patch(route('appointments.cancel', id), {}, { preserveScroll: true });
        }
    };

    return (
        <SalonLayout>
            <Head title="My appointments" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">My appointments</h1>
                <p className="mt-1 text-white/90">Your upcoming and past visits</p>
            </div>

            <div className="mt-6 text-right">
                <Link href={route('booking.create')} className="btn-grad">+ New booking</Link>
            </div>

            {appointments.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
                    You have no appointments yet. Book your first visit!
                </p>
            ) : (
                <div className="mt-4 space-y-4">
                    {appointments.map((a) => {
                        const st = statusStyles[a.status] ?? statusStyles.pending;
                        return (
                            <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-4" style={{ '--accent': st.color }}>
                                <div className="flex items-center gap-4">
                                    <div className="icon-bubble">{serviceIcon(a.service)}</div>
                                    <div>
                                        <p className="font-bold text-gray-900">{a.service}</p>
                                        <p className="text-sm text-gray-600">📅 {a.date} &nbsp; ⏰ {a.time}</p>
                                        <p className="text-sm text-gray-500">with {a.stylist} · Rs. {a.price}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={'rounded-full px-3 py-1 text-xs font-semibold capitalize ' + st.badge}>{a.status}</span>
                                    {a.can_cancel && (
                                        <button onClick={() => cancel(a.id)} className="text-sm font-medium text-red-600 hover:underline">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </SalonLayout>
    );
}
