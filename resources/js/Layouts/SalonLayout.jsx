import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import '../../css/salon.css';

export default function SalonLayout({ children }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const [open, setOpen] = useState(false);

    const NavLink = ({ name, children: label }) => (
        <Link href={route(name)} className={'nav-link' + (route().current(name) ? ' active' : '')}>
            {label}
        </Link>
    );

    return (
        <div className="salon-bg">
            <header className="salon-header">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <Link href={route('home')} className="brand">✂ Glow Salon</Link>

                    <button
                        type="button"
                        className="rounded-md border border-pink-200 px-3 py-1 text-pink-600 md:hidden"
                        onClick={() => setOpen(!open)}
                    >
                        Menu
                    </button>

                    <nav className={(open ? 'flex' : 'hidden') + ' w-full flex-col items-start gap-1 md:flex md:w-auto md:flex-row md:items-center'}>
                        <NavLink name="home">Home</NavLink>
                        <NavLink name="public.services">Services</NavLink>
                        <NavLink name="public.stylists">Beauticians</NavLink>
                        <NavLink name="public.about">About</NavLink>

                        {user?.role === 'customer' && <NavLink name="appointments.index">My appointments</NavLink>}
                        {user?.role === 'stylist' && <NavLink name="staff.dashboard">My schedule</NavLink>}
                        {user?.role === 'admin' && <NavLink name="admin.dashboard">Admin</NavLink>}

                        {user ? (
                            <>
                                <NavLink name="profile.edit">{user.name}</NavLink>
                                <Link href={route('logout')} method="post" as="button" className="nav-link">Log out</Link>
                            </>
                        ) : (
                            <>
                                <NavLink name="login">Log in</NavLink>
                                <Link href={route('register')} className="btn-grad !px-4 !py-1.5 text-sm">Register</Link>
                            </>
                        )}
                        {user?.role === 'customer' && (
                            <Link href={route('booking.create')} className="btn-grad !px-4 !py-1.5 text-sm md:ml-2">Book now</Link>
                        )}
                    </nav>
                </div>

                {user?.role === 'admin' && (
                    <div className="border-t border-purple-100 bg-purple-50/70">
                        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-1.5 text-sm">
                            <span className="mr-2 font-semibold text-purple-700">Admin:</span>
                            <NavLink name="admin.dashboard">Dashboard</NavLink>
                            <NavLink name="admin.appointments.index">Appointments</NavLink>
                            <NavLink name="admin.services.index">Services</NavLink>
                            <NavLink name="admin.stylists.index">Beauticians</NavLink>
                            <NavLink name="admin.inventory.index">Salon items</NavLink>
                            <NavLink name="admin.inventory.log">Stock log</NavLink>
                        </div>
                    </div>
                )}
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
                {flash?.success && (
                    <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">✅ {flash.success}</div>
                )}
                {flash?.error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">⚠️ {flash.error}</div>
                )}
                {children}
            </main>

            <footer className="footer">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm">
                    <span className="brand !text-white" style={{ WebkitTextFillColor: '#fff' }}>✂ Glow Salon</span>
                    <span>Look good. Feel great.</span>
                    <span>© {new Date().getFullYear()} Glow Salon. All rights reserved.</span>
                </div>
            </footer>
        </div>
    );
}