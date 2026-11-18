import { OTURUM_HATA_KODLARI, OturumHatasi, type OturumPortu } from '../port';

/**
 * Keycloak oturum uyarlayıcısı. Henüz hazır değil, yalnız iskelettir.
 *
 * İleriki akış şöyledir:
 * 1. Keycloak, Frappe için kimlik sağlayıcı olarak tanımlanır.
 * 2. Kullanıcı Keycloak giriş sayfasında giriş yapar.
 * 3. Frappe, Keycloak dönüşünde kendi oturumunu açar.
 * 4. Ön yüzde yalnız bu uyarlayıcı değişir. Ekranlar ve `OturumPortu` aynı kalır.
 *
 * `girisYap` Keycloak sayfasına yönlendirir. `mevcutOturum` Frappe oturumunu okur.
 * `cikisYap` hem Frappe hem Keycloak oturumunu kapatır.
 * API anahtarları ve MCP istemcileri ayrı kimlik bilgisi kullanır.
 */
function hazirDegil(): OturumHatasi {
  return new OturumHatasi(OTURUM_HATA_KODLARI.hazirDegil, 'Keycloak ile giriş henüz hazır değil.');
}

export function keycloakOturumUyarlayicisi(): OturumPortu {
  return {
    mevcutOturum: () => Promise.reject(hazirDegil()),
    girisYap: () => Promise.reject(hazirDegil()),
    cikisYap: () => Promise.reject(hazirDegil()),
    csrfBelirteci: () => {
      throw hazirDegil();
    },
  };
}
