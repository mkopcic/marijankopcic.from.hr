<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\RobotsController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WelcomeController;
use App\Http\Middleware\EnsureTeamMembership;
use App\Mail\DocsMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Spatie\Honeypot\ProtectAgainstSpam;

// Blog routes are domain-constrained and must win "/" on the blog subdomain,
// so they are registered before the portfolio routes below.
require __DIR__.'/blog.php';

Route::get('/', [WelcomeController::class, 'index'])->name('home');

Route::permanentRedirect('/register', '/login');

Route::get('/docs/{document}', [WelcomeController::class, 'document'])->name('docs.document');

Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');
Route::get('/robots.txt', [RobotsController::class, 'index'])->name('robots');
Route::permanentRedirect('/sitemap', '/sitemap.xml');

// Test ruta — samo local/dev
Route::get('/email-docs', function () {
    $to = config('mail.from.address');
    Mail::to($to)->send(new DocsMail);

    return 'Docs mail poslan na '.$to;
})->middleware('auth');

// After a submit the browser URL stays on /contact (no redirect), so a
// refresh or back-navigation issues a GET — send it to the contact section.
// Route::redirect() would register every verb and shadow the POST below.
Route::get('/contact', fn () => redirect(route('home').'#contact', 301));

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware(ProtectAgainstSpam::class)
    ->name('contact.store');

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->scopeBindings()
    ->group(function () {
        Route::inertia('dashboard', 'dashboard')->name('dashboard');
        Route::resource('users', UserController::class);
        Route::resource('posts', PostController::class)->except('show');
    });

Route::middleware(['auth'])->group(function () {
    Route::get('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
});

require __DIR__.'/settings.php';
