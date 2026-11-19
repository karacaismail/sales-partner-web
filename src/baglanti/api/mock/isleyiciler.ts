/**
 * Bütün örnek API işleyicileri.
 *
 * Her alanın kendi dosyası vardır. Yeni bir alan eklenince buraya da eklenir.
 */
import type { HttpHandler } from 'msw';
import { aciklamaIsleyicileri } from './aciklama';
import { agIsleyicileri } from './ag';
import { asistanIsleyicileri } from './asistan';
import { baglantilarIsleyicileri } from './baglantilar';
import { belgelerIsleyicileri } from './belgeler';
import { hakedisIsleyicileri } from './hakedis';
import { hareketlerIsleyicileri } from './hareketler';
import { karlilikIsleyicileri } from './karlilik';
import { kurallarIsleyicileri } from './kurallar';
import { musterilerIsleyicileri } from './musteriler';
import { odemelerIsleyicileri } from './odemeler';
import { ortaklarIsleyicileri } from './ortaklar';
import { oturumIsleyicileri } from './oturum';
import { ozetIsleyicileri } from './ozet';
import { profilIsleyicileri } from './profil';
import { raporIsleyicileri } from './rapor';
import { semaIsleyicileri } from './sema';
import { senaryolarIsleyicileri } from './senaryolar';
import { suzgecIsleyicileri } from './suzgec';
import { takvimIsleyicileri } from './takvim';
import { taslaklarIsleyicileri } from './taslaklar';
import { turlerIsleyicileri } from './turler';
import { vergiIsleyicileri } from './vergi';
import { yetkilerIsleyicileri } from './yetkiler';
import { yonetimIsleyicileri } from './yonetim';

/** Kurallar dosyası `/turler/:tur/kurallar/:surum` yolunu tutar. Türlerden önce gelmesi gerekmez. */
export const isleyiciler: HttpHandler[] = [
  ...oturumIsleyicileri,
  ...ozetIsleyicileri,
  ...yetkilerIsleyicileri,
  ...hakedisIsleyicileri,
  ...aciklamaIsleyicileri,
  ...raporIsleyicileri,
  ...agIsleyicileri,
  ...musterilerIsleyicileri,
  ...baglantilarIsleyicileri,
  ...odemelerIsleyicileri,
  ...belgelerIsleyicileri,
  ...hareketlerIsleyicileri,
  ...profilIsleyicileri,
  ...yonetimIsleyicileri,
  ...ortaklarIsleyicileri,
  ...turlerIsleyicileri,
  ...kurallarIsleyicileri,
  ...senaryolarIsleyicileri,
  ...karlilikIsleyicileri,
  ...vergiIsleyicileri,
  ...asistanIsleyicileri,
  ...semaIsleyicileri,
  ...suzgecIsleyicileri,
  ...takvimIsleyicileri,
  ...taslaklarIsleyicileri,
];
