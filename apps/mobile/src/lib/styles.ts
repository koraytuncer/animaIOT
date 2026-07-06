/** NativeLaunch showcase tarzı yüzey gölgeleri — RN boxShadow + iOS sürekli köşe. */
export const softShadow = {
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
  borderCurve: 'continuous' as const,
};

export const elevatedShadow = {
  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.1)',
  borderCurve: 'continuous' as const,
};

/** Yüzen tab bar altında liste/scroll içeriği için ekstra boşluk. */
export const TAB_BAR_CONTENT_INSET = 96;
