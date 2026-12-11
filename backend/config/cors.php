<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Allowed origins should include every host that will call this API:
    |   - localhost:8081  — Expo web / Metro bundler on the dev machine
    |   - 192.168.x.x    — your machine's LAN IP when testing on a physical device
    |
    | In production replace '*' in allowed_origins with your real domain(s).
    |
    */
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:8081'),],
    /*
    | Use allowed_origins_patterns when you need wildcard matching, e.g. for
    | Expo Go which uses a dynamic LAN URL like http://192.168.1.*:8081.
    | The value is an array of regex patterns.
    */
    'allowed_origins_patterns' => [
        '#^http://192\.168\.\d+\.\d+(:\d+)?$#',  // LAN device testing
        '#^http://10\.\d+\.\d+\.\d+(:\d+)?$#',   // LAN device testing (10.x range)
        '#^exp://.*#',                          // Expo Go deep-link scheme
    ],
    
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    /*
    | Credentials (cookies, Authorization headers) must be allowed so that
    | Sanctum token-based requests work correctly from mobile clients.
    */
    'supports_credentials' => true,
];
