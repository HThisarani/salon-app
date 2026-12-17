import { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

const roleLabels = { admin: 'Administrator', stylist: 'Beautician', customer: 'Customer' };

function Err({ message }) {
    return message ? <p className="mt-1 text-sm text-red-600">{message}</p> : null;
}

function Saved({ show }) {
    return show ? <span className="text-sm font-medium text-green-600">✅ Saved</span> : null;
}

function ProfileForm({ user }) {
    const form = useForm({ name: user.name, email: user.email });

    const submit = (e) => {
        e.preventDefault();
        form.patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="panel">
            <h2 className="text-lg font-bold text-gray-900">👤 Profile information</h2>
            <p className="mb-4 text-sm text-gray-500">Update your name and email address.</p>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="text-sm font-medium text-gray-700">Name</label>
                    <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} autoComplete="name" />
                    <Err message={form.errors.name} />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <input className="field" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} autoComplete="username" />
                    <Err message={form.errors.email} />
                </div>
            </div>

            <div className="mt-5 flex items-center gap-4">
                <button disabled={form.processing} className="btn-grad">Save changes</button>
                <Saved show={form.recentlySuccessful} />
            </div>
        </form>
    );
}

function PasswordForm() {
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
            onError: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <form onSubmit={submit} className="panel">
            <h2 className="text-lg font-bold text-gray-900">🔒 Change password</h2>
            <p className="mb-4 text-sm text-gray-500">Use a long, random password to keep your account safe.</p>

            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <label className="text-sm font-medium text-gray-700">Current password</label>
                    <input className="field" type="password" value={form.data.current_password} onChange={(e) => form.setData('current_password', e.target.value)} autoComplete="current-password" />
                    <Err message={form.errors.current_password} />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">New password</label>
                    <input className="field" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} autoComplete="new-password" />
                    <Err message={form.errors.password} />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Confirm new password</label>
                    <input className="field" type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} autoComplete="new-password" />
                    <Err message={form.errors.password_confirmation} />
                </div>
            </div>

            <div className="mt-5 flex items-center gap-4">
                <button disabled={form.processing} className="btn-grad">Update password</button>
                <Saved show={form.recentlySuccessful} />
            </div>
        </form>
    );
}

function DeleteAccount() {
    const [open, setOpen] = useState(false);
    const form = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        form.delete(route('profile.destroy'), {
            preserveScroll: true,
            onFinish: () => form.reset(),
        });
    };

    return (
        <div className="panel border border-red-100">
            <h2 className="text-lg font-bold text-red-700">⚠️ Delete account</h2>
            <p className="text-sm text-gray-500">
                Once your account is deleted, all of its data is permanently removed. This cannot be undone.
            </p>

            {!open ? (
                <button type="button" onClick={() => setOpen(true)} className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">
                    Delete my account
                </button>
            ) : (
                <form onSubmit={submit} className="mt-4 max-w-sm">
                    <label className="text-sm font-medium text-gray-700">Enter your password to confirm</label>
                    <input className="field" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                    <Err message={form.errors.password} />
                    <div className="mt-4 flex items-center gap-4">
                        <button disabled={form.processing} className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                            Yes, delete it
                        </button>
                        <button type="button" onClick={() => { setOpen(false); form.reset(); form.clearErrors(); }} className="text-sm text-gray-600 hover:underline">
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function Edit() {
    const user = usePage().props.auth.user;
    const joined = user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : null;

    return (
        <SalonLayout>
            <Head title="My profile" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">My profile</h1>
                <div className="gold-line" />
                <p className="mt-3 text-white/90">Manage your account details and security</p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
                <div className="card h-fit p-6 text-center" style={{ '--accent': '#8b5cf6' }}>
                    <div className="avatar mx-auto !h-20 !w-20 !text-3xl">{user.name.charAt(0).toUpperCase()}</div>
                    <h2 className="mt-3 text-xl font-bold text-gray-900">{user.name}</h2>
                    <p className="text-sm text-gray-500 break-all">{user.email}</p>
                    <span className="badge mt-3 bg-purple-100 text-purple-700">{roleLabels[user.role] ?? 'Customer'}</span>
                    {joined && <p className="mt-4 text-xs text-gray-400">Member since {joined}</p>}
                </div>

                <div className="space-y-6 lg:col-span-2">
                    <ProfileForm user={user} />
                    <PasswordForm />
                    <DeleteAccount />
                </div>
            </div>
        </SalonLayout>
    );
}