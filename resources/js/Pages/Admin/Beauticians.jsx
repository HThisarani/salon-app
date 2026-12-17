import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

const days = [
    [1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun'],
];

function Fields({ form, hasAccount }) {
    const { data, setData, errors } = form;

    const toggleDay = (d) => {
        setData('working_days', data.working_days.includes(d) ? data.working_days.filter((x) => x !== d) : [...data.working_days, d]);
    };

    const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div>
                <label className="text-sm font-medium text-gray-700">Name *</label>
                <input className="field" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                <Err k="name" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Specialty</label>
                <input className="field" placeholder="e.g. Hair stylist & colourist" value={data.specialty} onChange={(e) => setData('specialty', e.target.value)} />
                <Err k="specialty" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Years of experience</label>
                <input className="field" type="number" min="0" value={data.experience_years} onChange={(e) => setData('experience_years', e.target.value)} />
                <Err k="experience_years" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Phone</label>
                <input className="field" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                <Err k="phone" />
            </div>
            <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">Photo link (optional, a web address of a picture)</label>
                <input className="field" placeholder="https://..." value={data.photo_url} onChange={(e) => setData('photo_url', e.target.value)} />
                <Err k="photo_url" />
            </div>
            <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">Short bio</label>
                <textarea className="field" rows={2} value={data.bio} onChange={(e) => setData('bio', e.target.value)} />
                <Err k="bio" />
            </div>

            <div className="sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">Working days *</label>
                <div className="mt-1 flex flex-wrap gap-2">
                    {days.map(([d, label]) => (
                        <button type="button" key={d} onClick={() => toggleDay(d)} className={'day-pick' + (data.working_days.includes(d) ? ' selected' : '')}>
                            {label}
                        </button>
                    ))}
                </div>
                <Err k="working_days" />
                <p className="mt-1 text-xs text-gray-500">The salon's closed days (config/salon.php) override this.</p>
            </div>

            <div>
                <label className="text-sm font-medium text-gray-700">Starts at (optional)</label>
                <input className="field" type="time" value={data.work_start} onChange={(e) => setData('work_start', e.target.value)} />
                <Err k="work_start" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Finishes at (optional)</label>
                <input className="field" type="time" value={data.work_end} onChange={(e) => setData('work_end', e.target.value)} />
                <Err k="work_end" />
            </div>
            <p className="-mt-2 text-xs text-gray-500 sm:col-span-2">Leave the times empty to use the salon's opening hours.</p>

            <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
                <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                Active (can be booked by customers)
            </label>

            {hasAccount ? (
                <p className="rounded-xl bg-purple-50 px-4 py-3 text-sm text-purple-800 sm:col-span-2">
                    🔑 Login account: <strong>{hasAccount}</strong>
                </p>
            ) : (
                <div className="grid gap-4 rounded-xl bg-purple-50 p-4 sm:col-span-2 sm:grid-cols-2">
                    <p className="text-sm font-medium text-purple-800 sm:col-span-2">
                        🔑 Optional: create a login so this beautician can see their own schedule
                    </p>
                    <div>
                        <label className="text-sm text-gray-700">Login email</label>
                        <input className="field" type="email" value={data.account_email} onChange={(e) => setData('account_email', e.target.value)} />
                        <Err k="account_email" />
                    </div>
                    <div>
                        <label className="text-sm text-gray-700">Password (min 8 characters)</label>
                        <input className="field" type="password" value={data.account_password} onChange={(e) => setData('account_password', e.target.value)} />
                        <Err k="account_password" />
                    </div>
                </div>
            )}
        </div>
    );
}

const blank = {
    name: '', specialty: '', experience_years: '', phone: '', photo_url: '', bio: '',
    working_days: [1, 2, 3, 4, 5, 6], work_start: '', work_end: '', is_active: true,
    account_email: '', account_password: '',
};

function AddStylist() {
    const form = useForm(blank);

    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.stylists.store'), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="panel mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">➕ Add a beautician</h2>
            <Fields form={form} hasAccount={null} />
            <button disabled={form.processing} className="btn-grad mt-5">Add beautician</button>
        </form>
    );
}

function StylistRow({ stylist }) {
    const [editing, setEditing] = useState(false);
    const form = useForm({
        name: stylist.name,
        specialty: stylist.specialty ?? '',
        experience_years: stylist.experience_years ?? '',
        phone: stylist.phone ?? '',
        photo_url: stylist.photo_url ?? '',
        bio: stylist.bio ?? '',
        working_days: stylist.working_days,
        work_start: stylist.work_start ?? '',
        work_end: stylist.work_end ?? '',
        is_active: !!stylist.is_active,
        account_email: '',
        account_password: '',
    });

    const save = (e) => {
        e.preventDefault();
        form.put(route('admin.stylists.update', stylist.id), { preserveScroll: true, onSuccess: () => setEditing(false) });
    };

    const remove = () => {
        if (confirm('Delete this beautician? Beauticians with bookings are deactivated instead.')) {
            router.delete(route('admin.stylists.destroy', stylist.id), { preserveScroll: true });
        }
    };

    if (editing) {
        return (
            <form onSubmit={save} className="panel">
                <Fields form={form} hasAccount={stylist.account_email} />
                <div className="mt-5 flex gap-4">
                    <button disabled={form.processing} className="btn-grad">Save</button>
                    <button type="button" onClick={() => setEditing(false)} className="text-sm text-gray-600 hover:underline">Cancel</button>
                </div>
            </form>
        );
    }

    return (
        <div className="panel flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
                {stylist.photo_url ? (
                    <img src={stylist.photo_url} alt="" className="photo !h-14 !w-14" />
                ) : (
                    <div className="avatar !h-14 !w-14 !text-xl">{stylist.name.charAt(0).toUpperCase()}</div>
                )}
                <div>
                    <p className="font-bold text-gray-900">
                        {stylist.name}
                        {!stylist.is_active && <span className="badge ml-2 bg-gray-200 text-gray-600">Inactive</span>}
                        {stylist.account_email && <span className="badge ml-2 bg-purple-100 text-purple-700">Has login</span>}
                    </p>
                    <p className="text-sm text-gray-500">
                        {stylist.specialty || 'No specialty set'}
                        {stylist.experience_years !== null && ` · ${stylist.experience_years} yrs`}
                    </p>
                    <p className="text-xs text-gray-400">
                        Works: {days.filter(([d]) => stylist.working_days.includes(d)).map(([, l]) => l).join(', ')}
                        {stylist.work_start && ` · ${stylist.work_start} - ${stylist.work_end}`}
                    </p>
                </div>
            </div>
            <div className="flex gap-4 text-sm">
                <button onClick={() => setEditing(true)} className="font-medium text-pink-600 hover:underline">Edit</button>
                <button onClick={remove} className="font-medium text-red-600 hover:underline">Delete</button>
            </div>
        </div>
    );
}

export default function Stylists({ stylists }) {
    return (
        <SalonLayout>
            <Head title="Manage beauticians" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Beauticians</h1>
                <p className="mt-1 text-white/90">Profiles, working days and logins</p>
            </div>

            <div className="mt-8">
                <AddStylist />
                <div className="space-y-4">
                    {stylists.map((s) => <StylistRow key={s.id} stylist={s} />)}
                </div>
            </div>
        </SalonLayout>
    );
}