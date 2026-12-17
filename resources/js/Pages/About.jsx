import { Head, Link, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { accent } from '@/lib/salon';

export default function About({ open, close, closedDays }) {
    const { auth } = usePage().props;

    const steps = [
        { icon: '1️⃣', title: 'Create an account', text: 'Register in a few seconds, or log in if you already have one.' },
        { icon: '2️⃣', title: 'Choose service and stylist', text: 'Pick what you need and who you would like.' },
        { icon: '3️⃣', title: 'Pick a time', text: 'Select a free time slot that suits your day.' },
        { icon: '4️⃣', title: 'Relax', text: 'We confirm your booking. You can cancel from My appointments.' },
    ];

    return (
        <SalonLayout>
            <Head title="About" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold md:text-4xl">About Glow Salon</h1>
                <p className="mt-1 text-white/90">Simple online booking for a better salon visit.</p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
                <div className="card p-6" style={{ '--accent': accent(0) }}>
                    <div className="icon-bubble">🕘</div>
                    <h2 className="mt-3 text-xl font-bold text-gray-900">Opening hours</h2>
                    <p className="mt-2 text-gray-700">Open daily <strong>{open} - {close}</strong>.</p>
                    {closedDays.length > 0 && (
                        <p className="text-gray-700">Closed on {closedDays.join(', ')}.</p>
                    )}
                </div>
                <div className="card p-6" style={{ '--accent': accent(1) }}>
                    <div className="icon-bubble">💜</div>
                    <h2 className="mt-3 text-xl font-bold text-gray-900">Our promise</h2>
                    <p className="mt-2 text-gray-700">
                        Friendly service, clear prices and no waiting around. Book your time, arrive, and enjoy.
                    </p>
                </div>
            </div>

            <h2 className="section-title mt-12 mb-6 text-center">How <span>booking works</span></h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((s, i) => (
                    <div key={s.title} className="card p-5 text-center" style={{ '--accent': accent(i + 2) }}>
                        <div className="icon-bubble mx-auto">{s.icon}</div>
                        <h3 className="mt-3 font-bold text-gray-900">{s.title}</h3>
                        <p className="mt-1 text-sm text-gray-600">{s.text}</p>
                    </div>
                ))}
            </div>

            <div className="mt-10 text-center">
                <Link href={auth?.user ? route('booking.create') : route('register')} className="btn-grad">
                    {auth?.user ? 'Book an appointment' : 'Create your account'}
                </Link>
            </div>
        </SalonLayout>
    );
}
