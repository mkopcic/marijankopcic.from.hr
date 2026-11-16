<?php

use App\Http\Middleware\AuthenticateMcpToken;
use App\Mcp\Servers\BlogServer;
use Laravel\Mcp\Facades\Mcp;

Mcp::web('/mcp/blog', BlogServer::class)
    ->middleware(['throttle:60,1', AuthenticateMcpToken::class]);
