import { useEffect, useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import SalonLayout from '@/Layouts/SalonLayout';
import { serviceIcon } from '@/lib/salon';

export default function Create({ services, stylists, selectedService, minDate, maxDate, hours }) {
    const { auth } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        service_id: selectedService ?? '',
        stylist_id: '',
        date: '',
        time: '',
        phone: auth?.user?.phone ?? '',
        notes: '',
    });

    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setData('time', '');

        if (!data.service_id || !data.stylist_id || !data.date) {
            setSlots([]);
            return;
        }

        let cancelled = false;
        setLoading(true);

        window.axios
            .get(route('booking.slots'), {
                params: { service_id: data.service_id, stylist_id: data.stylist_id, date: data.date },
            })
            .then((res) => {
                if (!cancelled) setSlots(res.data.slots);
            })
            .catch(() => {
                if (!cancelled) setSlots([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [data.service_id, data.stylist_id, data.date]);

    const service = services.find((s) => String(s.id) === String(data.service_id));

    const submit = (e) => {
        e.preventDefault();
        post(route('booking.store'));
    };

    const field = 'mt-1 block w-full rounded-xl border-purple-200 shadow-sm focus:border-pink-500 focus:ring-pink-500';
    const err = 'mt-1 text-sm text-red-600';

    return (
        <SalonLayout>
            <Head title="Book an appointment" />

            <div className="page-banner">
                <h1 className="text-3xl font-extrabold">Book an appointment</h1>
                <p className="mt-1 text-white/90">Open daily {hours} (closed Sundays)</p>
            </div>

            <form onSubmit={submit} className="mx-auto mt-8 max-w-2xl space-y-5">
                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">1</span>Choose a service</p>
                    <select className={field} value={data.service_id} onChange={(e) => setData('service_id', e.target.value)}>
                        <option value="">Select a service</option>
                        {services.map((s) => (
                            <option key={s.id} value={s.id}>
                                {serviceIcon(s.name)} {s.name} - {s.duration_minutes} min - Rs. {Number(s.price).toFixed(2)}
                            </option>
                        ))}
                    </select>
                    {errors.service_id && <p className={err}>{errors.service_id}</p>}
                </div>

                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">2</span>Choose a stylist</p>
                    <select className={field} value={data.stylist_id} onChange={(e) => setData('stylist_id', e.target.value)}>
                        <option value="">Select a stylist</option>
                        {stylists.map((st) => (
                            <option key={st.id} value={st.id}>{st.name}</option>
                        ))}
                    </select>
                    {errors.stylist_id && <p className={err}>{errors.stylist_id}</p>}
                </div>

                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">3</span>Pick a date</p>
                    <input
                        type="date"
                        className={field}
                        min={minDate}
                        max={maxDate}
                        value={data.date}
                        onChange={(e) => setData('date', e.target.value)}
                    />
                    {errors.date && <p className={err}>{errors.date}</p>}
                </div>

                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">4</span>Pick a time</p>
                    {!data.service_id || !data.stylist_id || !data.date ? (
                        <p className="mt-2 text-sm text-gray-500">Choose a service, stylist and date to see available times.</p>
                    ) : loading ? (
                        <p className="mt-2 text-sm text-gray-500">Checking availability...</p>
                    ) : slots.length === 0 ? (
                        <p className="mt-2 text-sm text-gray-500">No times available on this date. Try another day.</p>
                    ) : (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {slots.map((s) => (
                                <button
                                    type="button"
                                    key={s.time}
                                    onClick={() => setData('time', s.time)}
                                    className={'slot' + (data.time === s.time ? ' selected' : '')}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    )}
                    {errors.time && <p className={err}>{errors.time}</p>}
                </div>

                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">5</span>Your phone number (optional)</p>
                    <input
                        type="tel"
                        className={field}
                        placeholder="e.g. 0771234567"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                    />
                    <p className="mt-1 text-xs text-gray-500">We will also send your WhatsApp confirmation and reminder to this number.</p>
                    {errors.phone && <p className={err}>{errors.phone}</p>}
                </div>

                <div className="step-card">
                    <p className="font-semibold text-gray-900"><span className="step-num">6</span>Notes (optional)</p>
                    <textarea className={field} rows={3} value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                    {errors.notes && <p className={err}>{errors.notes}</p>}
                </div>

                {service && (
                    <p className="text-center text-gray-700">
                        Total: <span className="text-lg font-bold text-pink-600">Rs. {Number(service.price).toFixed(2)}</span>{' '}
                        ({service.duration_minutes} min)
                    </p>
                )}

                <button type="submit" disabled={processing || !data.time} className="btn-grad w-full !py-3 text-lg">
                    Confirm booking
                </button>
            </form>
        </SalonLayout>
    );
}