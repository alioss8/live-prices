import { useEffect, useState } from "react";
import type { ConnectionStatus, PriceState, PriceStream } from "./types";

export const STREAM_BASE = "wss://stream.binance.com:9443/stream?streams=";

export function usePriceStream(symbols: string[]): PriceStream {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [prices, setPrices] = useState<Record<string, PriceState>>({});
  const [received, setReceived] = useState(0);

  // Dizi her render'da yeni nesne olabilir; useEffect'e sabit bir string veriyoruz
  const key = symbols.join(",");

  useEffect(() => {
    // ["btcusdt","ethusdt"] → "btcusdt@aggTrade/ethusdt@aggTrade"
    const url =
      STREAM_BASE +
      key
        .split(",")
        .map((s) => `${s}@aggTrade`)
        .join("/");
    let ws: WebSocket;
    let attempt = 0;
    let retryTimer: number | undefined;
    let stopped = false; // bileşen kapandı mı? kapandıysa yeniden bağlanma

    // Toplu çizim: sembol başına son fiyatı biriktir, kare başına bir kez uygula
    const pending = new Map<string, { price: number; time: number }>();
    let pendingCount = 0;
    let frame = 0;

    // Sessiz kopma: bu kadar süre hiç mesaj gelmezse bağlantı ölmüş sayılır
    const STALE_MS = 5_000;
    let lastMessageAt = Date.now();

    const flush = () => {
      frame = 0;
      const batch = new Map(pending);
      const count = pendingCount;
      pending.clear();
      pendingCount = 0;

      setReceived((n) => n + count);
      setPrices((old) => {
        const next = { ...old };
        for (const [symbol, { price, time }] of batch) {
          next[symbol] = { price, prev: old[symbol]?.price ?? null, time };
        }
        return next;
      });
    };

    const scheduleReconnect = () => {
      setStatus("reconnecting");
      // 0,5 sn'den başla, her denemede ikiye katla, 10 sn'yi geçme; ±%20 rastgelelik
      const delay =
        Math.min(10_000, 500 * 2 ** attempt) * (0.8 + Math.random() * 0.4);
      attempt += 1;
      retryTimer = window.setTimeout(connect, delay);
    };

    const connect = () => {
      ws = new WebSocket(url);

      ws.onopen = () => {
        attempt = 0; // başarılı: bekleme süresini sıfırla
        lastMessageAt = Date.now(); // yeni bağlantıya ilk mesaj için süre tanı
        setStatus("open");
      };

      ws.onmessage = (event) => {
        lastMessageAt = Date.now();
        const msg = JSON.parse(event.data);
        pending.set(msg.data.s, {
          price: Number(msg.data.p),
          time: msg.data.T,
        });
        pendingCount += 1;
        if (!frame) frame = requestAnimationFrame(flush); // bu kare için zaten planlandıysa tekrar planlama
      };

      ws.onclose = () => {
        if (stopped) return setStatus("closed");
        scheduleReconnect();
      };
    };

    // Watchdog: soket açık görünüp veri gelmiyorsa kendimiz yeniden bağlanırız
    const watchdog = window.setInterval(() => {
      if (ws.readyState !== WebSocket.OPEN) return; // zaten bağlanıyor ya da bekliyor
      if (Date.now() - lastMessageAt < STALE_MS) return;

      // Ölü bağlantıda close() kapanma cevabını bekler, onclose geç gelebilir:
      // eski soketi sustur, beklemeden yeniden bağlan
      ws.onclose = null;
      ws.onmessage = null;
      ws.close();
      scheduleReconnect();
    }, 1_000);

    setStatus("connecting");
    connect();

    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearInterval(watchdog);
      cancelAnimationFrame(frame);
      ws.close();
    };
  }, [key]);

  return { prices, status, received };
}
