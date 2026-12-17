import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';

function Stat({ label, value, icon, className }) {
    return (
        <div className={'stat ' + className}>
            <p className="text-sm text-white/90">{icon} {label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
        </div>
    );
}

function ItemFields({ form, categories, showQuantity }) {
    const { data, setData, errors } = form;
    const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
                <label className="text-sm font-medium text-gray-700">Item name *</label>
                <input className="field" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                <Err k="name" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Item code / SKU</label>
                <input className="field" value={data.sku} onChange={(e) => setData('sku', e.target.value)} />
                <Err k="sku" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Category *</label>
                <select className="field" value={data.category} onChange={(e) => setData('category', e.target.value)}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <Err k="category" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Unit * (bottle, box, pcs...)</label>
                <input className="field" value={data.unit} onChange={(e) => setData('unit', e.target.value)} />
                <Err k="unit" />
            </div>
            {showQuantity && (
                <div>
                    <label className="text-sm font-medium text-gray-700">Opening quantity *</label>
                    <input className="field" type="number" min="0" value={data.quantity} onChange={(e) => setData('quantity', e.target.value)} />
                    <Err k="quantity" />
                </div>
            )}
            <div>
                <label className="text-sm font-medium text-gray-700">Low-stock alert at *</label>
                <input className="field" type="number" min="0" value={data.reorder_level} onChange={(e) => setData('reorder_level', e.target.value)} />
                <Err k="reorder_level" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Cost price per unit (Rs.)</label>
                <input className="field" type="number" step="0.01" min="0" value={data.cost_price} onChange={(e) => setData('cost_price', e.target.value)} />
                <Err k="cost_price" />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700">Supplier</label>
                <input className="field" value={data.supplier} onChange={(e) => setData('supplier', e.target.value)} />
                <Err k="supplier" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-sm font-medium text-gray-700">Notes</label>
                <textarea className="field" rows={2} value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                <Err k="notes" />
            </div>
        </div>
    );
}

function AddItem({ categories }) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: '', sku: '', category: categories[0], unit: 'pcs', quantity: 0,
        reorder_level: 5, cost_price: '', supplier: '', notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.inventory.store'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    if (!open) {
        return <button onClick={() => setOpen(true)} className="btn-grad">➕ Add a salon item</button>;
    }

    return (
        <form onSubmit={submit} className="panel">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Add a salon item</h2>
            <ItemFields form={form} categories={categories} showQuantity />
            <div className="mt-5 flex gap-4">
                <button disabled={form.processing} className="btn-grad">Save item</button>
                <button type="button" onClick={() => setOpen(false)} className="text-sm text-gray-600 hover:underline">Cancel</button>
            </div>
        </form>
    );
}

function ItemRow({ item, categories }) {
    const [mode, setMode] = useState(null); // null | 'adjust' | 'edit'

    const adjust = useForm({ type: 'in', quantity: '', note: '' });
    const edit = useForm({
        name: item.name,
        sku: item.sku ?? '',
        category: item.category,
        unit: item.unit,
        reorder_level: item.reorder_level,
        cost_price: item.cost_price ?? '',
        supplier: item.supplier ?? '',
        notes: item.notes ?? '',
    });

    const submitAdjust = (e) => {
        e.preventDefault();
        adjust.post(route('admin.inventory.adjust', item.id), {
            preserveScroll: true,
            onSuccess: () => {
                adjust.reset();
                setMode(null);
            },
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        edit.put(route('admin.inventory.update', item.id), { preserveScroll: true, onSuccess: () => setMode(null) });
    };

    const remove = () => {
        if (confirm('Delete "' + item.name + '" and its stock history?')) {
            router.delete(route('admin.inventory.destroy', item.id), { preserveScroll: true });
        }
    };

    return (
        <>
            <tr className={item.low ? 'low-row' : ''}>
                <td>
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.sku || 'no code'} · {item.category}</p>
                </td>
                <td>
                    <span className="text-lg font-bold">{item.quantity}</span>{' '}
                    <span className="text-xs text-gray-500">{item.unit}</span>
                    {item.low && <span className="badge ml-2 bg-orange-100 text-orange-800">Low stock</span>}
                </td>
                <td className="text-gray-500">{item.reorder_level}</td>
                <td>{item.cost_price ? 'Rs. ' + Number(item.cost_price).toFixed(2) : '-'}</td>
                <td className="text-gray-600">{item.supplier || '-'}</td>
                <td>
                    <div className="flex flex-wrap gap-3 text-sm font-medium">
                        <button onClick={() => setMode(mode === 'adjust' ? null : 'adjust')} className="text-purple-600 hover:underline">Stock in/out</button>
                        <button onClick={() => setMode(mode === 'edit' ? null : 'edit')} className="text-pink-600 hover:underline">Edit</button>
                        <button onClick={remove} className="text-red-600 hover:underline">Delete</button>
                    </div>
                </td>
            </tr>

            {mode === 'adjust' && (
                <tr>
                    <td colSpan={6} className="!bg-purple-50/60">
                        <form onSubmit={submitAdjust} className="flex flex-wrap items-end gap-3">
                            <div>
                                <label className="text-xs text-gray-600">Action</label>
                                <select className="field" value={adjust.data.type} onChange={(e) => adjust.setData('type', e.target.value)}>
                                    <option value="in">➕ Stock in (received)</option>
                                    <option value="out">➖ Stock out (used / sold / damaged)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-600">Quantity ({item.unit})</label>
                                <input className="field !w-28" type="number" min="1" value={adjust.data.quantity} onChange={(e) => adjust.setData('quantity', e.target.value)} />
                                {adjust.errors.quantity && <p className="mt-1 text-xs text-red-600">{adjust.errors.quantity}</p>}
                            </div>
                            <div className="min-w-[12rem] flex-1">
                                <label className="text-xs text-gray-600">Note (optional)</label>
                                <input className="field" placeholder="e.g. New delivery, used for colouring" value={adjust.data.note} onChange={(e) => adjust.setData('note', e.target.value)} />
                            </div>
                            <button disabled={adjust.processing} className="btn-grad !px-5 !py-2 text-sm">Update stock</button>
                        </form>
                    </td>
                </tr>
            )}

            {mode === 'edit' && (
                <tr>
                    <td colSpan={6} className="!bg-pink-50/60">
                        <form onSubmit={submitEdit}>
                            <ItemFields form={edit} categories={categories} showQuantity={false} />
                            <p className="mt-2 text-xs text-gray-500">To change the quantity use "Stock in/out" so the history stays correct.</p>
                            <div className="mt-3 flex gap-4">
                                <button disabled={edit.processing} className="btn-grad !px-5 !py-2 text-sm">Save</button>
                                <button type="button" onClick={() => setMode(null)} className="text-sm text-gray-600 hover:underline">Cancel</button>
                            </div>
                        </form>
                    </td>
                </tr>
            )}
        </>
    );
}

export default function Inventory({ items, categories, filters, stats }) {
    const [search, setSearch] = useState(filters.search);

    const apply = (changes) => {
        router.get(route('admin.inventory.index'), { ...filters, search, ...changes }, { preserveState: true, replace: true });
    };

    return (
        <SalonLayout>
            <Head title="Salon items" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Salon items</h1>
                <div className="gold-line" />
                <p className="mt-3 text-white/90">Track products and supplies, stock in and out</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <Stat className="stat-3" icon="📦" label="Items" value={stats.items} />
                <Stat className="stat-2" icon="⚠️" label="Low stock" value={stats.low} />
                <Stat className="stat-4" icon="💰" label="Stock value (cost)" value={'Rs. ' + stats.value} />
            </div>

            <div className="mt-8">
                <AddItem categories={categories} />
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    apply({});
                }}
                className="mt-6 flex flex-wrap items-center gap-3"
            >
                <input className="field !w-64" placeholder="Search name or code" value={search} onChange={(e) => setSearch(e.target.value)} />
                <select className="field !w-auto" value={filters.category} onChange={(e) => apply({ category: e.target.value })}>
                    <option value="">All categories</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={filters.low} onChange={(e) => apply({ low: e.target.checked ? 1 : '' })} />
                    Low stock only
                </label>
                <button className="btn-outline">Search</button>
            </form>

            <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm">
                <table className="table-fancy">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>In stock</th>
                            <th>Alert at</th>
                            <th>Cost</th>
                            <th>Supplier</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => <ItemRow key={item.id} item={item} categories={categories} />)}
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={6} className="!py-8 text-center text-gray-500">No items found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </SalonLayout>
    );
}