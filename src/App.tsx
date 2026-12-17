import { useEffect, useRef, useState } from "react";
import { PriceRow } from "./PriceRow";
import { usePriceStream } from "./usePriceStream";

const SYMBOLS = [
  "btcusdt",
  "ethusdt",
  "solusdt",
  "bnbusdt",
  "xrpusdt",
  "dogeusdt",
];

const STATUS_TEXT = {
  connecting: "Bağlanıyor",
  open: "Canlı",
  reconnecting: "Yeniden bağlanıyor",
  closed: "Kapalı",
} as const;

export function App() {
  const { prices, status, received } = usePriceStream(SYMBOLS);

  // Toplu çizimin etkisini görmek için: saniyede kaç mesaj geliyor, kaç kez çiziyoruz?
  const renders = useRef(0);
  renders.current += 1;
  const receivedRef = useRef(received);
  receivedRef.current = received;

  const [stats, setStats] = useState({ msgs: 0, renders: 0 });
  useEffect(() => {
    let last = { received: receivedRef.current, renders: renders.current };
    const id = setInterval(() => {
      const now = { received: receivedRef.current, renders: renders.current };
      setStats({
        msgs: now.received - last.received,
        renders: now.renders - last.renders,
      });
      last = now;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <main>
      <header>
        <h1>Canlı Fiyatlar</h1>
        <span className={`status ${status}`}>{STATUS_TEXT[status]}</span>
      </header>
      <section className="board">
        {SYMBOLS.map((s) => (
          <PriceRow
            key={s}
            symbol={s.toUpperCase()}
            state={prices[s.toUpperCase()]}
          />
        ))}
      </section>
      <footer>
        {stats.msgs} mesaj/sn · {stats.renders} çizim/sn
      </footer>
    </main>
  );
}
