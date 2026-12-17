import { Head, Link, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { accent, serviceIcon } from '@/lib/salon';

export default function Services({ services }) {
    const { auth } = usePage().props;

    return (
        <SalonLayout>
            <Head title="Services" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold md:text-4xl">Our Services</h1>
                <p className="mt-1 text-white/90">Everything you need to look and feel your best.</p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((s, i) => (
                    <div key={s.id} className="card flex flex-col p-5" style={{ '--accent': accent(i) }}>
                        <div className="icon-bubble">{serviceIcon(s.name)}</div>
                        <h3 className="mt-3 text-lg font-bold text-gray-900">{s.name}</h3>
                        <p className="mt-1 flex-1 text-sm text-gray-600">{s.description}</p>
                        <div className="mt-4 flex items-center justify-between">
                            <span className="text-sm text-gray-500">⏱ {s.duration_minutes} min</span>
                            <span className="price-tag">Rs. {Number(s.price).toFixed(2)}</span>
                        </div>
                        <Link
                            href={auth?.user ? route('booking.create', { service: s.id }) : route('login')}
                            className="btn-outline mt-4"
                        >
                            Book this service
                        </Link>
                    </div>
                ))}
                {services.length === 0 && <p className="text-gray-500">No services available yet.</p>}
            </div>
        </SalonLayout>
    );
}
