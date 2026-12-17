import { Head, Link, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

const field = 'rounded-md border-gray-300 text-sm shadow-sm focus:border-rose-500 focus:ring-rose-500';

export default function Appointments({ appointments, filters, statuses }) {
    const applyFilter = (changes) => {
        router.get(route('admin.appointments.index'), { ...filters, ...changes }, { preserveState: true, replace: true });
    };

    const setStatus = (id, status) => {
        router.patch(route('admin.appointments.update', id), { status }, { preserveScroll: true });
    };

    return (
        <SalonLayout>
            <Head title="Appointments" />
            <h1 className="mb-5 text-2xl font-bold text-gray-900">Appointments</h1>

            <div className="mb-4 flex flex-wrap gap-3">
                <select className={field} value={filters.status} onChange={(e) => applyFilter({ status: e.target.value })}>
                    <option value="">All statuses</option>
                    {statuses.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                </select>
                <input type="date" className={field} value={filters.date} onChange={(e) => applyFilter({ date: e.target.value })} />
                {(filters.status || filters.date) && (
                    <button onClick={() => applyFilter({ status: '', date: '' })} className="text-sm text-gray-600 hover:underline">
                        Clear filters
                    </button>
                )}
            </div>

            <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
                <table className="min-w-full text-left text-sm">
                    <thead className="border-b text-gray-500">
                        <tr>
                            <th className="px-4 py-3">When</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Service</th>
                            <th className="px-4 py-3">Stylist</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.data.map((a) => (
                            <tr key={a.id} className="border-b align-top last:border-0">
                                <td className="px-4 py-3">{a.date}<br /><span className="text-gray-500">{a.time}</span></td>
                                <td className="px-4 py-3">{a.customer}<br /><span className="text-gray-500">{a.customer_email}</span></td>
                                <td className="px-4 py-3">{a.service}{a.notes && <p className="text-xs text-gray-500">Note: {a.notes}</p>}</td>
                                <td className="px-4 py-3">{a.stylist}</td>
                                <td className="px-4 py-3">Rs. {a.price}</td>
                                <td className="px-4 py-3">
                                    <select className={field + ' capitalize'} value={a.status} onChange={(e) => setStatus(a.id, e.target.value)}>
                                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                            </tr>
                        ))}
                        {appointments.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">No appointments found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {appointments.links && appointments.last_page > 1 && (
                <div className="mt-4 flex flex-wrap gap-1">
                    {appointments.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                preserveScroll
                                className={'rounded-md border px-3 py-1 text-sm ' + (l.active ? 'border-rose-600 bg-rose-600 text-white' : 'bg-white text-gray-700')}
                                dangerouslySetInnerHTML={{ __html: l.label }}
                            />
                        ) : (
                            <span key={i} className="rounded-md border bg-gray-100 px-3 py-1 text-sm text-gray-400" dangerouslySetInnerHTML={{ __html: l.label }} />
                        )
                    )}
                </div>
            )}
        </SalonLayout>
    );
}
