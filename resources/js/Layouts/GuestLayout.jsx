import { Link } from '@inertiajs/react';
import '../../css/salon.css';
import '../../css/auth.css';

export default function GuestLayout({ children, heading, text }) {
    return (
        <div className="auth-page">
            <div className="auth-shell">
                <div className="auth-side">
                    <Link href="/" className="auth-logo">✂ Glow Salon</Link>
                    <div>
                        <h2>{heading ?? 'Look good. Feel amazing.'}</h2>
                        <p>{text ?? 'Book your favourite beautician in a few clicks and never miss an appointment.'}</p>
                    </div>
                    <ul className="auth-perks">
                        <li>💇 Choose your beautician</li>
                        <li>📅 Pick your own time</li>
                        <li>🔔 Get booking reminders</li>
                    </ul>
                </div>
                <div className="auth-main">{children}</div>
            </div>
        </div>
    );
}