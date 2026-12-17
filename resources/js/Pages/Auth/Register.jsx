import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <GuestLayout heading="Join Glow Salon" text="Make a free account to book appointments and get reminders.">
            <Head title="Register" />

            <h1>Create account</h1>
            <p className="auth-sub">It only takes a minute</p>

            <form onSubmit={submit}>
                <label className="auth-label" htmlFor="name">Full name</label>
                <input
                    id="name"
                    className="auth-input"
                    placeholder="Your name"
                    value={data.name}
                    autoComplete="name"
                    autoFocus
                    onChange={(e) => setData('name', e.target.value)}
                />
                {errors.name && <div className="auth-error">{errors.name}</div>}

                <label className="auth-label" htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={data.email}
                    autoComplete="username"
                    onChange={(e) => setData('email', e.target.value)}
                />
                {errors.email && <div className="auth-error">{errors.email}</div>}

                <label className="auth-label" htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    className="auth-input"
                    placeholder="At least 8 characters"
                    value={data.password}
                    autoComplete="new-password"
                    onChange={(e) => setData('password', e.target.value)}
                />
                {errors.password && <div className="auth-error">{errors.password}</div>}

                <label className="auth-label" htmlFor="password_confirmation">Confirm password</label>
                <input
                    id="password_confirmation"
                    type="password"
                    className="auth-input"
                    placeholder="Type the password again"
                    value={data.password_confirmation}
                    autoComplete="new-password"
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                />
                {errors.password_confirmation && <div className="auth-error">{errors.password_confirmation}</div>}

                <button className="auth-btn" disabled={processing}>
                    {processing ? 'Please wait…' : 'Create account'}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link href={route('login')}>Log in</Link>
            </p>
            <Link href="/" className="auth-back">← Back to home</Link>
        </GuestLayout>
    );
}