# Live Prices

**Live:** https://live-prices-seven.vercel.app

A real-time crypto price board built with React, TypeScript and Vite. It streams trades for six coins from Binance's public WebSocket API and flashes each price green or red as it moves.

I built it to learn how to keep a real-time UI correct and fast: the hard part of WebSockets is not opening the connection, it is what happens when the network misbehaves or the market gets busy.

## What it handles

| Problem | Solution |
| --- | --- |
| A dropped connection | Reconnects with exponential backoff (0.5 s, doubling, capped at 10 s) plus ±20% jitter, so thousands of clients don't reconnect at the same moment. The counter resets once a connection opens. |
| A "silent" dead connection (socket looks open, no data, no `close` event) | A watchdog reconnects after 5 s without a message. It detaches the old socket instead of waiting for `close()`, which can hang on a dead connection. |
| Too many updates to render | Messages go into a buffer that keeps only the latest price per symbol; `requestAnimationFrame` applies it once per frame. ~130 messages/s render as at most 60 frames/s on a 60 Hz screen, no matter how busy the market gets. |
| Leaks on unmount | Cleanup closes the socket and cancels the retry timer, the watchdog and the pending frame. |

The footer shows messages/s and renders/s, so the effect of batching is visible.

## Things I learned the hard way

- Chrome DevTools' **Offline** mode does not close an open WebSocket; it only blocks new requests. I tested reconnects by closing the socket from the console instead.
- A render counter incremented in the component body counts double under React StrictMode. Counting commits in an effect gives the real number.
- Reading state inside `setInterval` sees a stale value (stale closure). The stats read from refs instead.
- React 18's automatic batching already merged many updates into fewer renders before I added `requestAnimationFrame`, but it gives no guarantee; rAF makes the cap explicit.

## Run it

```bash
npm install
npm run dev
```

The connection logic lives in [`src/usePriceStream.ts`](src/usePriceStream.ts).
