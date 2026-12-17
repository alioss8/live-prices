// Bir sembolün ekranda gösterilen son durumu
export type PriceState = {
  price: number;
  prev: number | null; // bir önceki fiyat: yükseldi mi düştü mü buna bakarak anlıyoruz
  time: number; // son işlemin zamanı (ms)
};

export type ConnectionStatus = "connecting" | "open" | "reconnecting" | "closed";

// usePriceStream'in döndürmesi gereken şey: arayüz sadece bunu bilir
export type PriceStream = {
  prices: Record<string, PriceState>; // anahtar: "BTCUSDT" gibi büyük harfli sembol
  status: ConnectionStatus;
  received: number; // şimdiye kadar gelen toplam mesaj sayısı (istatistik için)
};
