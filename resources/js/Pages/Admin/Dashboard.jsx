import { Head } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

function Stat({ label, value, icon, className }) {
    return (
        <div className={'stat ' + className}>
            <p className="text-sm text-white/90">{icon} {label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
        </div>
    );
}

export default function Dashboard({ stats, today }) {
    return (
        <SalonLayout>
            <Head title="Admin dashboard" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Admin dashboard</h1>
                <p className="mt-1 text-white/90">Overview of today's salon activity</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Stat className="stat-1" icon="📅" label="Appointments today" value={stats.today} />
                <Stat className="stat-2" icon="⏳" label="Pending approval" value={stats.pending} />
                <Stat className="stat-3" icon="👥" label="Customers" value={stats.customers} />
                <Stat className="stat-4" icon="💰" label="Revenue (completed)" value={'Rs. ' + stats.revenue} />
            </div>

            <h2 className="section-title mt-10 mb-4">Today's <span>schedule</span></h2>
            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-purple-50 text-purple-800">
                        <tr>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Service</th>
                            <th className="px-4 py-3">Stylist</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {today.map((a) => (
                            <tr key={a.id} className="border-t border-purple-50">
                                <td className="px-4 py-3">{a.time}</td>
                                <td className="px-4 py-3">{a.customer}</td>
                                <td className="px-4 py-3">{a.service}</td>
                                <td className="px-4 py-3">{a.stylist}</td>
                                <td className="px-4 py-3 capitalize">{a.status}</td>
                            </tr>
                        ))}
                        {today.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">No appointments today.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </SalonLayout>
    );
}
