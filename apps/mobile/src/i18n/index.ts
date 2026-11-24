import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import {
  DEFAULT_NAMESPACE,
  FALLBACK_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  LANGUAGES,
  type LanguageCode,
} from './config';

// Metro'da import.meta.glob yok (Vite'a özgü) — namespace'ler statik import edilir.
import trCommon from './locales/tr/common.json';
import trAuth from './locales/tr/auth.json';
import trFarms from './locales/tr/farms.json';
import trAnimals from './locales/tr/animals.json';
import trDevices from './locales/tr/devices.json';
import trDashboard from './locales/tr/dashboard.json';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enFarms from './locales/en/farms.json';
import enAnimals from './locales/en/animals.json';
import enDevices from './locales/en/devices.json';
import enDashboard from './locales/en/dashboard.json';

import azCommon from './locales/az/common.json';
import azAuth from './locales/az/auth.json';
import azFarms from './locales/az/farms.json';
import azAnimals from './locales/az/animals.json';
import azDevices from './locales/az/devices.json';
import azDashboard from './locales/az/dashboard.json';

import esCommon from './locales/es/common.json';
import esAuth from './locales/es/auth.json';
import esFarms from './locales/es/farms.json';
import esAnimals from './locales/es/animals.json';
import esDevices from './locales/es/devices.json';
import esDashboard from './locales/es/dashboard.json';

import ruCommon from './locales/ru/common.json';
import ruAuth from './locales/ru/auth.json';
import ruFarms from './locales/ru/farms.json';
import ruAnimals from './locales/ru/animals.json';
import ruDevices from './locales/ru/devices.json';
import ruDashboard from './locales/ru/dashboard.json';

import deCommon from './locales/de/common.json';
import deAuth from './locales/de/auth.json';
import deFarms from './locales/de/farms.json';
import deAnimals from './locales/de/animals.json';
import deDevices from './locales/de/devices.json';
import deDashboard from './locales/de/dashboard.json';

const resources: Resource = {
  tr: { common: trCommon, auth: trAuth, farms: trFarms, animals: trAnimals, devices: trDevices, dashboard: trDashboard },
  en: { common: enCommon, auth: enAuth, farms: enFarms, animals: enAnimals, devices: enDevices, dashboard: enDashboard },
  az: { common: azCommon, auth: azAuth, farms: azFarms, animals: azAnimals, devices: azDevices, dashboard: azDashboard },
  es: { common: esCommon, auth: esAuth, farms: esFarms, animals: esAnimals, devices: esDevices, dashboard: esDashboard },
  ru: { common: ruCommon, auth: ruAuth, farms: ruFarms, animals: ruAnimals, devices: ruDevices, dashboard: ruDashboard },
  de: { common: deCommon, auth: deAuth, farms: deFarms, animals: deAnimals, devices: deDevices, dashboard: deDashboard },
};

/** Cihaz dili destekleniyorsa onu, değilse İngilizce'yi seçer (ilk açılış için). */
function resolveDeviceLanguage(): LanguageCode {
  const deviceCode = getLocales()[0]?.languageCode;
  const supported = LANGUAGES.some((lang) => lang.code === deviceCode);
  return supported ? (deviceCode as LanguageCode) : FALLBACK_LANGUAGE;
}

void i18n
  .use(initReactI18next)
  .init({
    resources,
    // İlk açılışta cihaz dili kullanılır; kullanıcının elle seçtiği dil (AsyncStorage) bunu geçersiz kılar.
    lng: resolveDeviceLanguage(),
    fallbackLng: FALLBACK_LANGUAGE,
    defaultNS: DEFAULT_NAMESPACE,
    interpolation: {
      escapeValue: false,
    },
  });

let userSelectionLoaded = false;

// Kullanıcının elle seçtiği dil varsa cihaz dilinin önüne geçer.
void AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
  .then((stored) => {
    if (stored && stored !== i18n.language) {
      return i18n.changeLanguage(stored);
    }
  })
  .finally(() => {
    userSelectionLoaded = true;
  });

i18n.on('languageChanged', (lng) => {
  // Açılıştaki cihaz-dili ataması "kullanıcı seçimi" olarak kaydedilmez.
  if (!userSelectionLoaded) return;
  void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
});

export default i18n;
