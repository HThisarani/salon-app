import { Head, Link } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

function Stat({ label, value, icon, className }) {
    return (
        <div className={'stat ' + className}>
            <p className="text-sm text-white/90">{icon} {label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
        </div>
    );
}

export default function Dashboard({ stats, today, lowStock }) {
    return (
        <SalonLayout>
            <Head title="Admin dashboard" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Admin dashboard</h1>
                <div className="gold-line" />
                <p className="mt-3 text-white/90">Overview of today's salon activity</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Stat className="stat-1" icon="📅" label="Appointments today" value={stats.today} />
                <Stat className="stat-2" icon="⏳" label="Pending approval" value={stats.pending} />
                <Stat className="stat-3" icon="👥" label="Customers" value={stats.customers} />
                <Stat className="stat-4" icon="💰" label="Revenue (completed)" value={'Rs. ' + stats.revenue} />
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <h2 className="section-title mb-4">Today's <span>schedule</span></h2>
                    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
                        <table className="table-fancy">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Customer</th>
                                    <th>Service</th>
                                    <th>Beautician</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {today.map((a) => (
                                    <tr key={a.id}>
                                        <td>{a.time}</td>
                                        <td>{a.customer}</td>
                                        <td>{a.service}</td>
                                        <td>{a.stylist}</td>
                                        <td className="capitalize">{a.status}</td>
                                    </tr>
                                ))}
                                {today.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="!py-6 text-center text-gray-500">No appointments today.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div>
                    <h2 className="section-title mb-4">Low <span>stock</span></h2>
                    <div className="panel">
                        {lowStock.length === 0 ? (
                            <p className="text-sm text-gray-500">All items are well stocked. ✅</p>
                        ) : (
                            <ul className="space-y-3">
                                {lowStock.map((i) => (
                                    <li key={i.id} className="flex items-center justify-between text-sm">
                                        <span className="font-medium text-gray-800">{i.name}</span>
                                        <span className="badge bg-orange-100 text-orange-800">
                                            {i.quantity} {i.unit} left
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link href={route('admin.inventory.index', { low: 1 })} className="btn-outline mt-4 w-full">
                            Manage salon items
                        </Link>
                    </div>
                </div>
            </div>
        </SalonLayout>
    );
}