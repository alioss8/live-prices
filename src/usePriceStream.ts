import type { PriceStream } from "./types";

// Binance'in herkese açık birleşik akışı. Anahtar gerekmiyor.
// Örnek: wss://stream.binance.com:9443/stream?streams=btcusdt@aggTrade/ethusdt@aggTrade
// Gelen mesaj: { stream: "btcusdt@aggTrade", data: { s: "BTCUSDT", p: "97250.10", T: 1734420000000, ... } }
//   s = sembol, p = fiyat (string!), T = işlem zamanı
export const STREAM_BASE = "wss://stream.binance.com:9443/stream?streams=";

// ===== SENİN KISMIN =====
// 1) Bağlan: symbols'tan URL'i kur, WebSocket aç, status'u güncelle.
// 2) Mesajları işle: JSON'u parse et, sembol + fiyat + zamanı çıkar.
// 3) Kopunca yeniden bağlan: bekleme süresi her denemede artsın (backoff), bir üst sınırı olsun.
// 4) Toplu çiz: her mesajda setState YAPMA; güncellemeleri biriktir, kare başına bir kez uygula.
// 5) Temizlik: bileşen kapanınca soketi, zamanlayıcıları ve bekleyen kareyi iptal et.
export function usePriceStream(symbols: string[]): PriceStream {
  void symbols;
  return { prices: {}, status: "connecting", received: 0 };
}
