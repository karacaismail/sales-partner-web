/**
 * Örnek veri anahtarı.
 *
 * Örnek API (MSW) `ornek` ve `karma` kiplerinde çalışır. Ekran bu durumda
 * "Örnek veri" etiketini gösterir. Kip `VITE_API_KAYNAGI` ile seçilir.
 * Ayrıntı `veriKaynagi.ts` dosyasındadır.
 */
import { VERI_KAYNAGI } from './veriKaynagi';

/** Örnek API çalışıyor mu? `karma` kipinde de doğrudur. Çünkü bazı veriler örnektir. */
export const ORNEK_VERI_ETKIN: boolean = VERI_KAYNAGI !== 'sunucu';

/** Sunucunun örnek veri yanıtlarına eklediği başlık. Değeri `1` olur. */
export const ORNEK_VERI_BASLIGI = 'X-Ornek-Veri';
