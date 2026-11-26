import Activity01Icon from '@hugeicons/core-free-icons/Activity01Icon';
import BatteryMedium01Icon from '@hugeicons/core-free-icons/BatteryMedium01Icon';
import Building06Icon from '@hugeicons/core-free-icons/Building06Icon';
import CloudOffIcon from '@hugeicons/core-free-icons/CloudOffIcon';
import CpuIcon from '@hugeicons/core-free-icons/CpuIcon';
import DropletIcon from '@hugeicons/core-free-icons/DropletIcon';
import HeartPulseIcon from '@hugeicons/core-free-icons/HeartPulseIcon';
import Link01Icon from '@hugeicons/core-free-icons/Link01Icon';
import Logout01Icon from '@hugeicons/core-free-icons/Logout01Icon';
import PawPrintIcon from '@hugeicons/core-free-icons/PawPrintIcon';
import RepeatIcon from '@hugeicons/core-free-icons/RepeatIcon';
import SproutIcon from '@hugeicons/core-free-icons/SproutIcon';
import SunCloud01Icon from '@hugeicons/core-free-icons/SunCloud01Icon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import SunsetIcon from '@hugeicons/core-free-icons/SunsetIcon';
import ThermometerIcon from '@hugeicons/core-free-icons/ThermometerIcon';
import Unlink01Icon from '@hugeicons/core-free-icons/Unlink01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import ViewOffIcon from '@hugeicons/core-free-icons/ViewOffIcon';
import WarehouseIcon from '@hugeicons/core-free-icons/WarehouseIcon';
import { useIconColor } from 'panelui-native';
import { icon, type IconProps } from 'panelui-native/icons';
import { useCSSVariable } from 'uniwind';

/** İkonun renk vereceği semantik token (yalnızca token adı — ham renk yok). */
export type IconTone =
  | 'foreground'
  | 'muted-foreground'
  | 'primary'
  | 'destructive'
  | 'success'
  | 'warning'
  | 'info';

export interface AppIconProps extends IconProps {
  /** Renk verilmediğinde ve bir PanelUI yüzeyi (ör. Button) renk sağlamadığında kullanılacak token. */
  tone?: IconTone;
}

/**
 * PanelUI'ın kendi ikon fabrikası (`icon()`) ve kendi glif seti (Hugeicons) ile alan ikonları.
 * PanelUI'da bulunmayan glifler (pati, çiftlik, cihaz…) kütüphanenin ikonlarıyla aynı davranır:
 * önce `color` prop'u, sonra çevreleyen `IconColorProvider` (Button vb.), en son tema token'ı.
 * Token değeri `useCSSVariable` ile okunur — tema değişince ikon da değişir.
 */
function createAppIcon(glyph: Parameters<typeof icon>[0], size = 18) {
  // `icon()` bir yedek renk ister; her çizimde aşağıda token'dan çözülen renk verildiği için kullanılmaz.
  const Base = icon(glyph, { size, color: 'currentColor' });

  function AppIcon({ tone = 'foreground', color, ...props }: AppIconProps) {
    const inherited = useIconColor();
    const token = useCSSVariable(`--color-${tone}`);
    const resolved = color ?? inherited ?? (typeof token === 'string' ? token : undefined);
    return <Base {...props} color={resolved} />;
  }

  return AppIcon;
}

export const AnimalIcon = createAppIcon(PawPrintIcon);
export const FarmIcon = createAppIcon(WarehouseIcon);
export const DeviceIcon = createAppIcon(CpuIcon);
export const AssignmentIcon = createAppIcon(Link01Icon);
export const UnassignIcon = createAppIcon(Unlink01Icon);
export const CompanyIcon = createAppIcon(Building06Icon);
export const PersonIcon = createAppIcon(UserIcon);
export const AppMarkIcon = createAppIcon(SproutIcon);
export const OfflineIcon = createAppIcon(CloudOffIcon);
export const LogoutIcon = createAppIcon(Logout01Icon);
export const BatteryIcon = createAppIcon(BatteryMedium01Icon);
/** PanelUI `EyeIcon`'ın karşılığı — kütüphane yalnız açık gözü dışa aktarıyor. */
export const EyeOffIcon = createAppIcon(ViewOffIcon, 16);

// Telemetri ölçümleri
export const ActivityIcon = createAppIcon(Activity01Icon);
export const TemperatureIcon = createAppIcon(ThermometerIcon);
export const HeartRateIcon = createAppIcon(HeartPulseIcon);
export const OxygenIcon = createAppIcon(DropletIcon);
export const RuminationIcon = createAppIcon(RepeatIcon);

// Hava durumu (mock kart)
export const WeatherIcon = createAppIcon(SunCloud01Icon);
export const SunriseGlyph = createAppIcon(SunriseIcon);
export const SunsetGlyph = createAppIcon(SunsetIcon);
