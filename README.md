# amb-fe

Next.js App Router frontend + BFF for Circle.

## Scripts
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run typecheck`

## Environment
Copy `.env.example` to `.env.local`:

```env
BACKEND_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

- `BACKEND_API_URL` is used only in server-side route handlers (`app/api/*`).
- `NEXT_PUBLIC_SOCKET_URL` is used for Socket.IO realtime chat connection.

## Notes
- Browser REST calls use Next.js BFF routes only (`/api/*`).
- Realtime messaging is handled through Socket.IO.
