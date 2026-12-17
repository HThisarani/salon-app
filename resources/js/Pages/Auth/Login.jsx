import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout heading="Welcome back!" text="Log in to see your appointments and book your next visit.">
            <Head title="Log in" />

            <h1>Log in</h1>
            <p className="auth-sub">Enter your details to continue</p>

            {status && <div className="auth-status">{status}</div>}

            <form onSubmit={submit}>
                <label className="auth-label" htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={data.email}
                    autoComplete="username"
                    autoFocus
                    onChange={(e) => setData('email', e.target.value)}
                />
                {errors.email && <div className="auth-error">{errors.email}</div>}

                <label className="auth-label" htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    className="auth-input"
                    placeholder="Your password"
                    value={data.password}
                    autoComplete="current-password"
                    onChange={(e) => setData('password', e.target.value)}
                />
                {errors.password && <div className="auth-error">{errors.password}</div>}

                <div className="auth-row">
                    <label>
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />{' '}
                        Remember me
                    </label>
                    {canResetPassword && <Link href={route('password.request')}>Forgot password?</Link>}
                </div>

                <button className="auth-btn" disabled={processing}>
                    {processing ? 'Please wait…' : 'Log in'}
                </button>
            </form>

            <p className="auth-switch">
                New here? <Link href={route('register')}>Create an account</Link>
            </p>
            <Link href="/" className="auth-back">← Back to home</Link>
        </GuestLayout>
    );
}