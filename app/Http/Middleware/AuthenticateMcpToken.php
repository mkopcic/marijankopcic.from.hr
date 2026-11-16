<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateMcpToken
{
    /**
     * Accept the request only with the configured bearer token, and act
     * as the configured blog author for the rest of the request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = (string) config('blog.mcp.token');
        $bearerToken = (string) $request->bearerToken();

        if ($token === '' || ! hash_equals($token, $bearerToken)) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $author = User::where('email', config('blog.mcp.author_email'))->first();

        if ($author === null) {
            return response()->json(['message' => 'MCP author is not configured.'], 500);
        }

        Auth::setUser($author);

        return $next($request);
    }
}
