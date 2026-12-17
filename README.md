# ✂ Glow Salon – Appointment & Salon Management System

A full-stack web application for managing salon appointments, beauticians, services and salon items (inventory).
Customers book online, beauticians see their own schedule, and the admin runs the whole salon from one dashboard.

Built with **Laravel 13**, **Inertia.js**, **React**, **Tailwind CSS** and **MySQL**.

---

## Features

### Customers

- Browse public pages: Home, Services, Beauticians, About
- Create an account and log in
- Book an appointment in steps: service → beautician → date → time → phone → notes
- See only the time slots that are really free
- View and cancel their own appointments
- Edit their profile, change password, delete account
- Receive a **booking confirmation** and an **appointment reminder** by email (and WhatsApp, optional)

### Beauticians (stylist role)

- Own login and a **My schedule** page
- See their upcoming appointments and update the status
- Working days and working hours are set by the admin and respected when booking

### Admin

- Dashboard with totals, today's appointments and low-stock alerts
- Manage services (name, price, duration, active / hidden)
- Manage beauticians (profile, speciality, experience, working days and hours, optional login account)
- Manage all appointments (confirm, complete, cancel)
- **Salon items:** products and supplies with categories, quantity, minimum level and low-stock warnings
- **Stock log:** every stock increase or decrease is recorded

---

## How the system works

1. **Roles.** Every user has a `role`: `customer`, `stylist` or `admin`. After login, people are sent to the right place (customer → My appointments, beautician → My schedule, admin → Dashboard). Middleware blocks other roles from admin and staff pages.
2. **Booking and availability.** `AvailabilityService` builds the free time slots from opening hours, the beautician's working days and hours, the service duration and existing appointments. When a booking is saved, the beautician row is locked inside a database transaction, so two people cannot take the same slot at the same time.
3. **Price snapshot.** The price is copied into the appointment, so later price changes do not alter old bookings.
4. **Notifications.** After a booking, `AppointmentNotifier` sends a confirmation email (and a WhatsApp message if Twilio is set up). A scheduled command, `salon:send-reminders`, runs every 30 minutes and sends one reminder for appointments starting within the next 24 hours. A failed email or message never breaks a booking; it is only written to the log.
5. **Inventory.** Each stock change creates a `stock_movements` record, so there is a full history of who changed what.

---

## Tech stack

| Part          | Technology                                                              |
| ------------- | ----------------------------------------------------------------------- |
| Backend       | Laravel 13 (PHP 8.3)                                                    |
| Frontend      | React with Inertia.js (no separate API)                                 |
| Styling       | Tailwind CSS and a custom theme (`resources/css/salon.css`, `auth.css`) |
| Database      | MySQL (XAMPP / phpMyAdmin)                                              |
| Auth          | Laravel Breeze (React)                                                  |
| Build tool    | Vite                                                                    |
| Notifications | Laravel Mail, Twilio WhatsApp API (optional)                            |

---

## Folder guide

```
app/
  Console/Commands/SendAppointmentReminders.php   reminder command
  Http/Controllers/                               booking, pages, staff, profile
  Http/Controllers/Admin/                         admin controllers
  Http/Middleware/                                admin and stylist checks
  Mail/AppointmentMail.php                        email class
  Models/                                         User, Service, Stylist, Appointment, InventoryItem, StockMovement
  Services/                                       AvailabilityService, AppointmentNotifier, WhatsAppService
config/salon.php                                  salon name, opening hours, WhatsApp keys
database/migrations/                              table structure
database/seeders/DatabaseSeeder.php               sample data and demo logins
resources/css/                                    salon.css, auth.css
resources/js/Layouts/                             SalonLayout, GuestLayout
resources/js/Pages/                               all React pages
resources/views/emails/appointment.blade.php      email design
routes/web.php                                    all website addresses
routes/console.php                                reminder schedule
```

---

## Setup on your computer (Windows + XAMPP)

**You need:** PHP 8.3, Composer, Node.js 22, Git, and XAMPP (Apache and MySQL).

1. Clone the project and open the folder:
    ```
    git clone https://github.com/YOUR-NAME/salon-app.git
    cd salon-app
    ```
2. Install the packages:
    ```
    composer install
    npm install
    ```
3. Create the settings file and key:
    ```
    copy .env.example .env
    php artisan key:generate
    ```
4. In phpMyAdmin (http://localhost/phpmyadmin) create an empty database named `salon`.
5. Open `.env` and check:
    ```
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=salon
    DB_USERNAME=root
    DB_PASSWORD=
    APP_TIMEZONE=Asia/Colombo
    ```
6. Create the tables and sample data:
    ```
    php artisan migrate --seed
    ```
7. Start the site in two terminals:
    ```
    php artisan serve
    npm run dev
    ```
8. Open **http://localhost:8000**

---

## Demo accounts

| Role       | Email               | Password |
| ---------- | ------------------- | -------- |
| Admin      | admin@salon.test    | password |
| Customer   | customer@salon.test | password |
| Beautician | stylist@salon.test  | password |

**Change these passwords before putting the site online.**

---

## Settings

### Salon details – `config/salon.php`

- `name` – salon name shown in emails
- `open`, `close` – opening hours
- `interval` – minutes between booking times
- `closed_days` – closed days (0 = Sunday)
- `max_days_ahead` – how far ahead customers can book

### Email – `.env`

For testing, emails are written to `storage/logs/laravel.log`:

```
MAIL_MAILER=log
```

For real emails (Gmail with an app password):

```
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=yourname@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM_ADDRESS=yourname@gmail.com
MAIL_FROM_NAME="Glow Salon"
```

### WhatsApp (optional, Twilio)

```
TWILIO_SID=...
TWILIO_TOKEN=...
TWILIO_WHATSAPP_FROM=+14155238886
```

In the Twilio sandbox, each phone must send the join code first. Sending to any customer needs an approved WhatsApp business sender. Leave these empty to use email only.

### Reminders

- Test once: `php artisan salon:send-reminders`
- Run automatically while developing: `php artisan schedule:work`
- On a server, add a cron job that runs `php artisan schedule:run` every minute.

---

## Backup

GitHub stores only the code. The database data is **not** in GitHub. Export `salon.sql` from phpMyAdmin (database `salon` → Export) regularly. To restore, create an empty `salon` database and use Import.

---

## Useful commands

| Command                            | Purpose                                        |
| ---------------------------------- | ---------------------------------------------- |
| `php artisan migrate`              | Apply new database changes                     |
| `php artisan migrate:fresh --seed` | Delete everything and rebuild with sample data |
| `php artisan route:clear`          | Clear the route cache                          |
| `php artisan config:clear`         | Clear the settings cache                       |
| `php artisan test`                 | Run the tests                                  |
| `npm run build`                    | Build the frontend for production              |

---

## Author

Harasara Thisarani Kuruppu
