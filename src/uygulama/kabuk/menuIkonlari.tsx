import {
  ApartmentOutlined,
  AuditOutlined,
  BankOutlined,
  CalendarOutlined,
  CheckSquareOutlined,
  ClusterOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  HomeOutlined,
  LineChartOutlined,
  LinkOutlined,
  QuestionCircleOutlined,
  RobotOutlined,
  TeamOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';

/**
 * Her menü sayfasının ikonu. İkon yazıyı tamamlar, yerine geçmez.
 * Okumakta zorlanan kişi sayfayı ikondan da tanır.
 */
export const MENU_IKONLARI: Record<string, ReactNode> = {
  bugun: <HomeOutlined aria-hidden />,
  'hakedis-aylar': <WalletOutlined aria-hidden />,
  ag: <ApartmentOutlined aria-hidden />,
  musteriler: <TeamOutlined aria-hidden />,
  baglantilar: <LinkOutlined aria-hidden />,
  odemeler: <CreditCardOutlined aria-hidden />,
  belgeler: <FileTextOutlined aria-hidden />,
  'yonetim-ozet': <DashboardOutlined aria-hidden />,
  'yonetim-kararlar': <CheckSquareOutlined aria-hidden />,
  'yonetim-ay-kapanisi': <CalendarOutlined aria-hidden />,
  'yonetim-odemeler': <BankOutlined aria-hidden />,
  'yonetim-vergi': <AuditOutlined aria-hidden />,
  'yonetim-ortaklar': <TeamOutlined aria-hidden />,
  'yonetim-turler': <ClusterOutlined aria-hidden />,
  'yonetim-senaryolar': <ExperimentOutlined aria-hidden />,
  'yonetim-karlilik': <LineChartOutlined aria-hidden />,
  asistan: <RobotOutlined aria-hidden />,
  yardim: <QuestionCircleOutlined aria-hidden />,
  profil: <UserOutlined aria-hidden />,
};

/**
 * Bir menü bağlantısı yalnız kendi yolunda mı seçili görünür?
 * Başka bir menü yolu bu yolun altındaysa evet. Örneğin "/yonetim" yalnız kendinde seçilir.
 * Böylece "/yonetim/kararlar" sayfasında "Özet" seçili görünmez.
 */
export function tamEslesmeMi(yol: string, tumYollar: readonly string[]): boolean {
  if (yol === '/') return true;
  return tumYollar.some((diger) => diger !== yol && diger.startsWith(`${yol}/`));
}
