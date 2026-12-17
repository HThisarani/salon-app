import { Head, Link, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { accent } from '@/lib/salon';

export default function Stylists({ stylists }) {
    const { auth } = usePage().props;

    return (
        <SalonLayout>
            <Head title="Stylists" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold md:text-4xl">Meet Our Stylists</h1>
                <p className="mt-1 text-white/90">Friendly, skilled and ready to look after you.</p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {stylists.map((st, i) => (
                    <div key={st.id} className="card flex flex-col items-center p-6 text-center" style={{ '--accent': accent(i) }}>
                        <div className="avatar">{st.name.charAt(0).toUpperCase()}</div>
                        <h3 className="mt-3 text-lg font-bold text-gray-900">{st.name}</h3>
                        <p className="mt-1 flex-1 text-sm text-gray-600">{st.bio || 'Professional stylist at Glow Salon.'}</p>
                        <Link
                            href={auth?.user ? route('booking.create') : route('login')}
                            className="btn-outline mt-4"
                        >
                            Book with {st.name}
                        </Link>
                    </div>
                ))}
                {stylists.length === 0 && <p className="text-gray-500">No stylists available yet.</p>}
            </div>
        </SalonLayout>
    );
}
