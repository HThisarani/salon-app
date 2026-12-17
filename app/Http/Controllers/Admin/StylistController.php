<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stylist;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StylistController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Beauticians', [
            'stylists' => Stylist::with('user')->orderBy('name')->get()->map->toPage(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $account = $this->accountFrom($request, $data);

        $stylist = Stylist::create($data);
        $this->attachAccount($stylist, $account);

        return back()->with('success', 'Beautician added.');
    }

    public function update(Request $request, Stylist $stylist): RedirectResponse
    {
        $data = $this->validated($request);
        $account = $stylist->user_id ? null : $this->accountFrom($request, $data);

        $stylist->update($data);
        $this->attachAccount($stylist, $account);

        return back()->with('success', 'Beautician updated.');
    }

    public function destroy(Stylist $stylist): RedirectResponse
    {
        if ($stylist->appointments()->exists()) {
            $stylist->update(['is_active' => false]);

            return back()->with('success', 'This beautician has bookings, so they were deactivated instead of deleted.');
        }

        $stylist->delete();

        return back()->with('success', 'Beautician deleted.');
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'specialty' => ['nullable', 'string', 'max:120'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:60'],
            'phone' => ['nullable', 'string', 'max:30'],
            'photo_url' => ['nullable', 'url', 'max:500'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'working_days' => ['required', 'array', 'min:1'],
            'working_days.*' => ['integer', 'between:0,6'],
            'work_start' => ['nullable', 'date_format:H:i', 'required_with:work_end'],
            'work_end' => ['nullable', 'date_format:H:i', 'required_with:work_start'],
            'is_active' => ['required', 'boolean'],
            'account_email' => ['nullable', 'email', 'max:255', 'unique:users,email'],
            'account_password' => ['nullable', 'string', 'min:8', 'required_with:account_email'],
        ]);

        if (! empty($data['work_start']) && ! empty($data['work_end']) && $data['work_end'] <= $data['work_start']) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'work_end' => 'The finishing time must be after the starting time.',
            ]);
        }

        return $data;
    }

    /** Pull the login details out of the validated data (they are not stylist columns). */
    private function accountFrom(Request $request, array &$data): ?array
    {
        $account = null;

        if (! empty($data['account_email'])) {
            $account = ['email' => $data['account_email'], 'password' => $data['account_password']];
        }

        unset($data['account_email'], $data['account_password']);

        return $account;
    }

    private function attachAccount(Stylist $stylist, ?array $account): void
    {
        if (! $account) {
            return;
        }

        $user = User::create([
            'name' => $stylist->name,
            'email' => $account['email'],
            'password' => $account['password'],
            'role' => 'stylist',
        ]);

        $stylist->update(['user_id' => $user->id]);
    }
}
