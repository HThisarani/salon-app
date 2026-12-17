import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

const input = 'block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-rose-500 focus:ring-rose-500';

function Fields({ form }) {
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <div>
                <input className={input} placeholder="Name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                {form.errors.name && <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>}
            </div>
            <div>
                <input className={input} type="number" placeholder="Duration (minutes)" value={form.data.duration_minutes} onChange={(e) => form.setData('duration_minutes', e.target.value)} />
                {form.errors.duration_minutes && <p className="mt-1 text-xs text-red-600">{form.errors.duration_minutes}</p>}
            </div>
            <div>
                <input className={input} type="number" step="0.01" placeholder="Price (Rs.)" value={form.data.price} onChange={(e) => form.setData('price', e.target.value)} />
                {form.errors.price && <p className="mt-1 text-xs text-red-600">{form.errors.price}</p>}
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />
                Active (visible to customers)
            </label>
            <div className="sm:col-span-2">
                <textarea className={input} rows={2} placeholder="Description" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
            </div>
        </div>
    );
}

function AddService() {
    const form = useForm({ name: '', description: '', duration_minutes: 30, price: '', is_active: true });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.services.store'), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="mb-6 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-semibold text-gray-900">Add a service</h2>
            <Fields form={form} />
            <button disabled={form.processing} className="mt-4 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50">
                Add service
            </button>
        </form>
    );
}

function ServiceRow({ service }) {
    const [editing, setEditing] = useState(false);
    const form = useForm({
        name: service.name,
        description: service.description ?? '',
        duration_minutes: service.duration_minutes,
        price: service.price,
        is_active: !!service.is_active,
    });

    const save = (e) => {
        e.preventDefault();
        form.put(route('admin.services.update', service.id), { preserveScroll: true, onSuccess: () => setEditing(false) });
    };

    const remove = () => {
        if (confirm('Delete this service? Services with bookings are deactivated instead.')) {
            router.delete(route('admin.services.destroy', service.id), { preserveScroll: true });
        }
    };

    if (editing) {
        return (
            <form onSubmit={save} className="rounded-xl bg-white p-5 shadow-sm">
                <Fields form={form} />
                <div className="mt-4 flex gap-3">
                    <button disabled={form.processing} className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50">Save</button>
                    <button type="button" onClick={() => setEditing(false)} className="text-sm text-gray-600 hover:underline">Cancel</button>
                </div>
            </form>
        );
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
            <div>
                <p className="font-semibold text-gray-900">
                    {service.name}{' '}
                    {!service.is_active && <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">Inactive</span>}
                </p>
                <p className="text-sm text-gray-500">{service.duration_minutes} min - Rs. {Number(service.price).toFixed(2)}</p>
            </div>
            <div className="flex gap-4 text-sm">
                <button onClick={() => setEditing(true)} className="text-rose-600 hover:underline">Edit</button>
                <button onClick={remove} className="text-red-600 hover:underline">Delete</button>
            </div>
        </div>
    );
}

export default function Services({ services }) {
    return (
        <SalonLayout>
            <Head title="Manage services" />
            <h1 className="mb-5 text-2xl font-bold text-gray-900">Services</h1>
            <AddService />
            <div className="space-y-3">
                {services.map((s) => <ServiceRow key={s.id} service={s} />)}
            </div>
        </SalonLayout>
    );
}
