import { yuvaKaydet } from '@/uygulama/yuvalar';
import { AsistanIpucu } from './AsistanIpucu';

/**
 * Asistan özelliğinin kabuk yuvaları.
 * Şimdilik niyet yüzeyinde yalnız bir ipucu durur. Asistan henüz çalışmaz.
 */
yuvaKaydet('niyet-yuzeyi', AsistanIpucu);
