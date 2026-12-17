import { Head, Link, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { accent, serviceIcon } from '@/lib/salon';

const features = [
    { icon: '📅', title: 'Easy online booking', text: 'Book any time of day from your phone or computer.' },
    { icon: '💇', title: 'Choose your stylist', text: 'Pick the stylist you like and see only their free times.' },
    { icon: '⏰', title: 'Pick your time', text: 'Live availability, so there are no double bookings.' },
    { icon: '📋', title: 'Manage visits', text: 'See, track and cancel your appointments in one place.' },
];

export default function Home({ services, stylistCount }) {
    const { auth } = usePage().props;
    const bookHref = auth?.user ? route('booking.create') : route('login');

    return (
        <SalonLayout>
            <Head title="Glow Salon" />

            <section className="hero px-6 py-14 text-center md:py-20">
                <p className="mb-3 inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium">✨ Beauty &amp; hair salon</p>
                <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">Look good. Feel great.</h1>
                <p className="mx-auto mt-4 max-w-xl text-lg text-white/90">
                    Choose your service, pick your stylist and book the time that suits you, all online.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href={bookHref} className="btn-white">Book an appointment</Link>
                    <Link href={route('public.services')} className="btn-ghost">View services</Link>
                </div>
                <p className="mt-6 text-sm text-white/80">{stylistCount} stylists ready to welcome you</p>
            </section>

            <section className="mt-12">
                <h2 className="section-title mb-6 text-center">Why book with <span>Glow Salon</span></h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {features.map((f, i) => (
                        <div key={f.title} className="card p-5 text-center" style={{ '--accent': accent(i) }}>
                            <div className="icon-bubble mx-auto">{f.icon}</div>
                            <h3 className="mt-3 font-bold text-gray-900">{f.title}</h3>
                            <p className="mt-1 text-sm text-gray-600">{f.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mt-14">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                    <h2 className="section-title">Popular <span>services</span></h2>
                    <Link href={route('public.services')} className="font-semibold text-pink-600 hover:underline">See all services →</Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s, i) => (
                        <div key={s.id} className="card flex flex-col p-5" style={{ '--accent': accent(i) }}>
                            <div className="icon-bubble">{serviceIcon(s.name)}</div>
                            <h3 className="mt-3 text-lg font-bold text-gray-900">{s.name}</h3>
                            <p className="mt-1 flex-1 text-sm text-gray-600">{s.description}</p>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-gray-500">⏱ {s.duration_minutes} min</span>
                                <span className="price-tag">Rs. {Number(s.price).toFixed(2)}</span>
                            </div>
                        </div>
                    ))}
                    {services.length === 0 && <p className="text-gray-500">No services available yet.</p>}
                </div>
            </section>

            <section className="mt-14 rounded-3xl p-8 text-center text-white" style={{ background: 'linear-gradient(135deg,#f97316,#ec4899,#8b5cf6)' }}>
                <h2 className="text-2xl font-extrabold md:text-3xl">Ready for a fresh new look?</h2>
                <p className="mt-2 text-white/90">It takes less than a minute to book.</p>
                <Link href={bookHref} className="btn-white mt-5">Book now</Link>
            </section>
        </SalonLayout>
    );
}
