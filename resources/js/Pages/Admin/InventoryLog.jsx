import { Head, Link } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

export default function InventoryLog({ movements }) {
    return (
        <SalonLayout>
            <Head title="Stock log" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Stock log</h1>
                <div className="gold-line" />
                <p className="mt-3 text-white/90">Every stock in and stock out, newest first</p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm">
                <table className="table-fancy">
                    <thead>
                        <tr>
                            <th>When</th>
                            <th>Item</th>
                            <th>Change</th>
                            <th>Balance</th>
                            <th>Note</th>
                            <th>By</th>
                        </tr>
                    </thead>
                    <tbody>
                        {movements.data.map((m) => (
                            <tr key={m.id}>
                                <td className="text-gray-600">{m.when}</td>
                                <td className="font-medium text-gray-900">{m.item}</td>
                                <td>
                                    <span className={'badge ' + (m.type === 'in' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700')}>
                                        {m.type === 'in' ? '+' : '-'}{m.quantity} {m.unit}
                                    </span>
                                </td>
                                <td>{m.balance_after}</td>
                                <td className="text-gray-600">{m.note || '-'}</td>
                                <td className="text-gray-600">{m.by || '-'}</td>
                            </tr>
                        ))}
                        {movements.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="!py-8 text-center text-gray-500">No stock movements yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {movements.last_page > 1 && (
                <div className="mt-4 flex flex-wrap gap-1">
                    {movements.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                preserveScroll
                                className={'rounded-md border px-3 py-1 text-sm ' + (l.active ? 'border-pink-600 bg-pink-600 text-white' : 'bg-white text-gray-700')}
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