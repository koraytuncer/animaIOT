// Kullanım kılavuzu içeriğinin İngilizce karşılığı (guide-content.mjs ile aynı yapı, sıra ve görsel anahtarları).
// Web/partner etiketleri apps/web/src/core/i18n/locales/en/*.json'daki gerçek İngilizce metinlerdir;
// yönetim paneli yalnızca Türkçe olduğundan admin etiketleri Türkçe bırakılıp parantez içinde İngilizce açıklanır.

export const INTRO = {
  title: 'AnimaIOT user guide',
  lead: 'AnimaIOT collects data from sensor devices worn by livestock, links every reading to the right animal and turns health problems into early warnings. This guide walks through each panel menu by menu, with screenshots. If you are just getting started, follow the "Quick start" section first.',
  panels: [
    [
      'Farmer panel (web)',
      'For individual and corporate farmers. This is where you register farms and animals, add devices, assign a device to an animal, and follow live readings and the health chart.',
    ],
    [
      'Partner panel (web)',
      'For business partners who monitor their own device fleet. This is where you check device status, set alarm thresholds, open support tickets and find your integration details (API key, webhook). In the English interface, partner screens use the word "Company" (for example "Company Login").',
    ],
    [
      'Admin panel',
      'For the platform team. Partners, device inventory, device profiles, firmware and OTA updates, system-wide alarm thresholds, support and audit logs are all managed here.',
    ],
  ],
  conventions: [
    'Lists have a search box and a "Columns" menu at the top; the "Details", "Edit" and "Delete" buttons on each row act on that record.',
    'Actions that cannot be undone, such as deleting, always ask you to confirm first.',
    'In the farmer panel, the farm switcher in the top-left corner sets the active farm; the Animals and Devices screens only show records from that farm.',
    'Device status is shown as "Online" or "Offline"; a device that has not sent data for a few minutes is marked offline automatically.',
    'The web panel and the mobile app are available in Turkish, English, German, Azerbaijani, Spanish and Russian, and messages from the server arrive in the selected language. The admin panel is in Turkish only.',
    'If you cannot see a menu or button in the admin panel, your role is not allowed to perform that action.',
  ],
};

/** Çiftçinin ilk gününden ilk alarma kadar: [başlık, açıklama] */
export const QUICKSTART = [
  [
    'Create an account',
    'In the web panel, click "Sign up". Choose a membership type: "Individual" (your own farm) or "Corporate" (on behalf of your company). Enter your first and last name, email, phone, password, country and language, then click "Sign Up".',
  ],
  [
    'Create your first farm',
    'After you sign up, the setup screen opens. For a corporate account, the "Company Info" step comes first and asks for the company name, tax number and tax office. Then enter the farm name, country, city and (optionally) district, and click "Create Farm & Start".',
  ],
  [
    'Add your animals',
    'Go to Animals → "New Animal". The ear tag is required and must be unique; choose the animal type, gender and breed, then enter the birth date and status.',
  ],
  [
    'Add the device to your farm',
    'Go to Devices → "Add Device". Enter the "Device Code" printed on the device or its box and the 6-character "Activation Code", then click "Add Device". If the codes match, the device is linked to your active farm.',
  ],
  [
    'Assign the device to an animal',
    'In the Devices list, click "Assign" on the row of an unassigned device and choose the animal. A device can be assigned to only one animal at a time; the assignment history is kept, so older readings stay with the right animal.',
  ],
  [
    'Start monitoring',
    'Go to Animals → "Details": the latest readings update live, and the "Health Chart" shows history from 7 days up to 1 year. If body temperature or heart rate leaves the normal range, the related card turns red and shows an explanation.',
  ],
];

/** [grup, [[görsel, başlık, ne işe yarar, [yapılabilenler], ipucu?]]] */
export const FARMER = [
  [
    'Sign-in and account',
    [
      [
        'web-login',
        'Log in',
        'Farmers sign in with their email and password. The session is stored securely in the browser and stays open even if you refresh the page.',
        ['Sign in with email and password', 'Create a new account with the "Sign up" link', 'Reset your password with "Forgot password?"'],
        'If you have a partner account, the sign-in screen is different: add /partner/login to the end of the web address.',
      ],
      [
        'web-forgot-password',
        'Forgot password',
        'Opens from the "Forgot password?" link on the sign-in screen. Enter the email address registered to your account, and "Send reset link" sends a password reset link to that address. When you open the link, set your new password in the "New password" and "Confirm new password" fields, then go back to the sign-in screen.',
        [
          'By default the link is valid for 60 minutes and can be used only once',
          'Saving the new password signs you out on all devices',
        ],
        'For security reasons, the screen does not reveal whether an account exists for that address; if no email arrives, check your spam folder. Emails can only be sent once an administrator has configured the SMTP settings.',
      ],
      [
        'web-register',
        'Sign up',
        'Creates a new farmer account. "Individual" is for producers who run their own farm; "Corporate" is for companies that manage farms on behalf of a business.',
        ['Choose a membership type', 'Choose your country and interface language', 'The password must be at least 8 characters'],
        null,
      ],
      [
        'web-settings',
        'Account Settings',
        'Open it from the user menu in the bottom-left corner. Update your first name, last name and phone; corporate accounts also find their company and location details here.',
        ['Update your profile with "Save Settings"', '"Change Password" card: changing your password signs you out on your other devices'],
        null,
      ],
    ],
  ],
  [
    'Farmer panel menu',
    [
      [
        'web-dashboard',
        'Home',
        'A summary of the active farm: number of farms, active animals, online devices, device-animal assignments and how your animals are split by health status (active, sick, sold, dead).',
        ['Change the active farm with the farm switcher in the top-left corner', 'Jump from a card to the related list'],
        null,
      ],
      [
        'web-farms',
        'Farms',
        'A list of all your farms and their locations (city / district).',
        ['Add a farm with "New Farm"', '"Edit" and "Delete" on each row'],
        'If you have more than one farm, switch between them with the switcher in the top-left corner; the Animals and Devices screens are filtered by the selected farm.',
      ],
      [
        'web-dialog-farm',
        'New Farm',
        'Farm name, country and city are required; district is optional. The city and district lists depend on the country (for example, Germany uses states).',
        null,
        null,
      ],
      [
        'web-animals',
        'Animals',
        'The animals on the active farm: ear tag, name, type, breed, gender and status.',
        ['Register an animal with "New Animal"', 'See live readings and the chart with "Details"', 'Change the status (active, sick, sold, dead) with "Edit"', 'Search and sort'],
        null,
      ],
      [
        'web-dialog-animal',
        'New Animal',
        'The ear tag is required and must be unique in the system; the form warns you if the number is already registered. Once you choose the animal type, the breed list fills with breeds of that type.',
        null,
        null,
      ],
      [
        'web-animal-detail',
        'Animal Detail',
        "The animal's identity details, the battery level and last contact of the attached device, live reading cards (activity, body temperature, heart rate, blood oxygen, mount activity) and the health chart.",
        [
          'The reading cards update as new data arrives from the device, without refreshing the page',
          '"Health Chart": a single reading or "All"; 7 Days, 30 Days, 3 Months, 1 Year or "Date Range"',
          'Add a photo of the animal with "Upload Image"',
        ],
        "The chart shows data from the moment the device was assigned to the animal. Even if the device is replaced, older readings stay in the animal's history.",
      ],
      [
        'web-animal-alert',
        'Health alert',
        'When body temperature rises above 39.5 °C, heart rate falls outside 48–84 bpm or blood oxygen drops below 90%, the related card turns red; the icon in the corner of the card explains the alert.',
        null,
        'In the example on this screen, the animal has a fever: both temperature and heart rate are high. A check by a veterinarian is recommended.',
      ],
      [
        'web-devices',
        'Devices',
        'Devices added to the active farm: device code, assigned animal, firmware version, status and last seen time.',
        ['Claim a device by its code with "Add Device"', 'Link an unassigned device to an animal with "Assign"', 'End an animal assignment with "Remove"'],
        'If a device shows as "Offline", check its battery and coverage; it comes back online automatically once data starts arriving.',
      ],
      [
        'web-dialog-device-claim',
        'Add Device to Farm',
        "The device code is printed on the device or its box; the 6-character activation code is on the box or in the setup document. Both codes are checked together, so no one can add someone else's device by mistake.",
        null,
        null,
      ],
    ],
  ],
];

export const PARTNER = [
  [
    'Partner panel',
    [
      [
        'partner-login',
        'Partner login',
        'Partner accounts are created by the platform team, and your sign-in details are sent to you. In the English interface this screen is titled "Company Login". On your first sign-in, the "Complete Company Info" screen asks for your tax number, tax office, city and district.',
        ['Sign in with email and password', 'Go back to the farmer sign-in with the "Individual user login" link', 'Reset your password with "Forgot password?"'],
        null,
      ],
      [
        'partner-forgot-password',
        'Forgot Password',
        "Opens from the \"Forgot password?\" link on the partner sign-in screen. Enter the email of the partner account; the link you receive opens the partner panel's own \"Set New Password\" screen.",
        ['The link can be used only once and stops working when it expires', 'Saving the new password signs out all sessions'],
        null,
      ],
      [
        'partner-devices',
        'Devices',
        'Devices assigned to your organization: status, communication protocol (HTTP, MQTT, LoRa…), firmware version and last seen time.',
        ['Search and sort', 'Open the device page with "Details"'],
        null,
      ],
      [
        'partner-device-detail',
        'Device Detail',
        "The device's battery, signal and last-updated cards, its configuration (send interval, update policy and channel, OTA, configuration profile) and a telemetry chart for the last 24 hours.",
        ['Choose the reading shown in the chart (battery, temperature, heart rate…)', 'Open a ticket about this device with "Open Support Ticket"'],
        null,
      ],
      [
        'partner-alarm-rules',
        'Alarm Rules',
        'Readings from your devices are checked against these thresholds. Unless a farm- or device-specific rule exists, they apply to all of your devices; if you never save anything, the system defaults apply.',
        ['Min./max. body temperature, min./max. heart rate, min. battery level', 'Save thresholds specific to your organization with "Save"', 'Remove your custom thresholds with "Reset to System Defaults"'],
        'An alarm closes on its own once the value returns to normal; values that hover around a limit do not trigger repeated alarms.',
      ],
      [
        'partner-tickets',
        'Support Tickets',
        'The tickets you have opened with the platform team, with priority, status (Open, In Progress, Resolved, Closed) and date.',
        ['Open a ticket with "New Ticket"', "See the message and the admin's reply with \"Details\""],
        null,
      ],
      [
        'partner-dialog-ticket',
        'New Ticket',
        'If you choose "Device Issue", you pick the device and the subject is filled in automatically; "Other Topic" opens a general ticket. Priority can be Low, Normal or High.',
        null,
        null,
      ],
      [
        'partner-ticket-detail',
        'Ticket detail',
        "The ticket's message, priority, status and the platform team's reply. When a reply arrives, the status changes to \"In Progress\" or \"Resolved\".",
        null,
        null,
      ],
      [
        'partner-settings',
        'My Account',
        'Your partner profile and integration details, in four tabs: Company Info, Tax Information, Location, Integration.',
        [
          'Update the company name, contact person and phone',
          '"Integration" tab: API key, webhook secret and telemetry endpoint (with "Copy")',
          '"Change Password"',
        ],
        'Integration details are generated by the system and are read-only. Use the webhook secret to verify the signature of events delivered by webhook.',
      ],
    ],
  ],
];

export const ADMIN = [
  [
    'General (Genel)',
    [
      [
        'admin-login',
        'Admin login (Yönetici Girişi)',
        'Only administrator accounts can sign in. Roles, from most to least privileged: "Süper Admin" (Super Admin) > "Admin" > "Destek" (Support) > "Gözlemci" (Viewer). Viewers can only look; Support users can only manage support tickets.',
        null,
        null,
      ],
      [
        'admin-forgot-password',
        'Forgot password (Şifremi Unuttum)',
        'Opens from the "Şifremi unuttum" (Forgot password) link on the admin sign-in screen. The reset link leads to the admin panel, where you save the new password on the "Yeni Şifre Belirle" (Set New Password) screen.',
        null,
        'Password reset emails are sent with the settings under "Sistem Ayarları" (System Settings) → "E-posta / SMTP" (Email / SMTP). After saving the settings, use "Test E-posta Gönder" (Send Test Email) to send a test email to your own address.',
      ],
      [
        'admin-dashboard',
        'Overview (Genel Bakış)',
        'Shortcut cards to the "Partnerler" (Partners), "Cihazlar" (Devices) and "Destek" (Support) screens.',
        null,
        null,
      ],
    ],
  ],
  [
    'Operations (Operasyon)',
    [
      [
        'admin-devices',
        'Devices (Cihazlar)',
        'Every device on the platform: status, firmware, OTA policy, profile, and the partner and farm it belongs to.',
        [
          'Add a single device or produce a batch with "Yeni Cihaz" (New Device)',
          'Apply settings to the selected devices in bulk with "Cihaz Konfigürasyonu" (Device Configuration)',
          '"Detay" (Details), "Düzenle" (Edit), "Sil" (Delete)',
          'Select several rows to remove their assignments in bulk',
        ],
        null,
      ],
      [
        'admin-dialog-device',
        'New Device (Yeni Cihaz)',
        'On the "Tekil Ekle" (Add Single) tab, enter the device code, hardware type, target endpoint and, optionally, a partner. The "Çoklu / Otomatik Üret" (Bulk / Auto Generate) tab creates many devices in one go; each device gets its secret key and 6-character activation code automatically.',
        null,
        'The device code cannot be changed once created. Print the activation code on the device box; the farmer claims the device with this code.',
      ],
      [
        'admin-device-detail',
        'Device detail',
        'Device and software details (firmware, hardware type, update policy and channel, send interval, profile), communication settings and ownership (partner, farm, assigned animal).',
        ['Change settings with "Düzenle" (Edit)'],
        null,
      ],
      [
        'admin-dialog-device-config',
        'Device Configuration (Cihaz Konfigürasyonu)',
        'On the left, filter by partner, device code or firmware and select the devices; on the right, pick a configuration profile or fill in the fields by hand. Only the fields you fill in are updated.',
        ['Save a new template with "Bu Ayarları Profil Olarak Kaydet" (Save These Settings as a Profile)', 'Send to the selected devices with "Uygula" (Apply)'],
        'The device picks up the new settings by itself on its next connection; no restart is needed.',
      ],
      [
        'admin-gateways',
        "Gateways (Gateway'ler)",
        'Inventory of LoRa gateways and base stations: code, name, status, signal, frequency and number of connected devices.',
        ['Register a gateway with "Yeni Gateway" (New Gateway)', 'See its location and connected devices with "Detay" (Details)'],
        null,
      ],
      ['admin-dialog-gateway', 'New Gateway (Yeni Gateway)', 'Enter the gateway code, name, frequency (MHz), latitude/longitude and address. The code cannot be changed later.', null, null],
      ['admin-gateway-detail', 'Gateway detail', "The gateway's status, signal, frequency, address and connected devices.", null, null],
      [
        'admin-partners',
        'Partners (Partnerler)',
        'Business partners: email, status ("Aktif" (Active) or "Onay Bekliyor" (Pending Approval)) and device count.',
        ['Create an account with "Yeni Partner" (New Partner)', 'Open the partner page with "Detay" (Details)', 'Approve a partner that is pending approval'],
        null,
      ],
      [
        'admin-dialog-partner',
        'New Partner (Yeni Partner)',
        'Enter the partner name, the contact person\'s first and last name, email and phone. A temporary password is generated automatically (you can regenerate and copy it); the partner signs in with these details and completes their profile.',
        null,
        null,
      ],
      [
        'admin-partner-detail',
        'Partner Detail (Partner Detayı)',
        "The partner's contact and tax details, status and the devices assigned to the partner.",
        ['Link devices to the partner with "Cihaz Ata" (Assign Device)', 'Detach a device from the partner with "Kaldır" (Remove) on its row'],
        null,
      ],
      [
        'admin-tickets',
        'Support Tickets (Destek Talepleri)',
        'All tickets from partners: subject, partner, device, priority, status and date.',
        ['Open a ticket with "Detay" (Details)'],
        null,
      ],
      [
        'admin-ticket-detail',
        'Ticket Detail (Talep Detayı)',
        'The partner\'s message and the ticket details. To reply, type in the "Admin yanıtı" (Admin reply) field on the right and click "Gönder" (Send); change the status and priority on the left.',
        null,
        'Users with the "Destek" (Support) role can only take action on this screen.',
      ],
    ],
  ],
  [
    'IoT Control Plane (IoT Kontrol Planı)',
    [
      [
        'admin-config-profiles',
        'Device Profiles (Cihaz Profilleri)',
        'Shared settings templates that can be assigned to devices: protocol, target type, target endpoint, send interval and retry count.',
        ['Create a template with "Yeni Profil" (New Profile)', '"Düzenle" (Edit), "Sil" (Delete)'],
        null,
      ],
      [
        'admin-dialog-config-profile',
        'Create New Profile (Yeni Profil Oluştur)',
        'Profile name and description, protocol (HTTP, MQTT, LoRa…), target type and endpoint, interval / retry / timeout values, and the OTA update policy and channel.',
        null,
        null,
      ],
      [
        'admin-firmware',
        'Firmware',
        'Uploaded firmware versions: channel ("Stable"…), hardware type, file, size and upload date.',
        ['Upload a file with "Yeni Firmware" (New Firmware)', 'See rollouts and update history with "Detay" (Details)', '"Sil" (Delete)'],
        null,
      ],
      [
        'admin-dialog-firmware',
        'Upload New Firmware (Yeni Firmware Yükle)',
        'Choose the version number, hardware type, release notes and file. If you fill in "Beklenen SHA-256" (Expected SHA-256), the server compares the digest of the uploaded file with it and rejects the upload if they do not match. Large files show an upload progress percentage.',
        null,
        null,
      ],
      ['admin-firmware-detail', 'Firmware detail', 'Version details, file digest (checksum), rollouts of this version and the per-device update history.', null, null],
      [
        'admin-ota',
        'OTA Updates (OTA Güncellemeleri)',
        'Over-the-air (wireless) firmware rollouts: total firmware, active rollouts, success and failure counts, and the list of rollouts.',
        ['Open the rollout wizard with "Yeni OTA Başlat" (Start New OTA)', '"Firmware Yükle" (Upload Firmware) shortcut', 'Follow a rollout with "Detay" (Details)'],
        null,
      ],
      [
        'admin-dialog-ota',
        'Start New OTA Update (Yeni OTA Güncellemesi Başlat)',
        'A four-step wizard: "Firmware" (the version to roll out) → "Hedef" (Target: all devices, by partner or selected devices) → "Zamanlama" (Schedule: now or at a later date, gradual percentage, an optional auto-stop threshold and a rollback version) → "Onay" (Confirm).',
        null,
        'In a gradual rollout, only some of the devices are updated first. If the failure rate exceeds the threshold you set, the rollout stops on its own, and devices that already received the new version are automatically returned to the rollback version (or, if none was selected, to their previous version).',
      ],
      [
        'admin-ota-detail',
        'OTA Rollout Detail (OTA Dağıtım Detayı)',
        'Cards for firmware, target, schedule and the number of eligible devices; a progress bar split into successful / failed / in progress / pending, and update records per device.',
        ['Cancel a pending or in-progress rollout (optionally with a rollback)'],
        null,
      ],
      [
        'admin-alarm-rules',
        'Alarm Rules (Alarm Kuralları)',
        'System-wide default thresholds: min./max. body temperature, min./max. heart rate, min. battery level and the cover-open alarm. They apply when there is no device, farm or partner rule.',
        ['"Kaydet" (Save)'],
        'Order of precedence: device rule → farm rule → partner rule → system default. Partners manage their own defaults in the partner panel.',
      ],
    ],
  ],
  [
    'Management (Yönetim)',
    [
      [
        'admin-users',
        'Team & Permissions (Ekip & Yetkiler)',
        'Administrator accounts: role, status and last sign-in.',
        ['Add an administrator with "Yeni Kullanıcı" (New User)', 'Change a role with "Düzenle" (Edit)', '"Sil" (Delete)'],
        'Only a "Süper Admin" (Super Admin) can use this screen.',
      ],
      ['admin-dialog-user', 'New User (Yeni Kullanıcı)', 'Enter the first name, last name, email, phone, password and a role: "Süper Admin" (Super Admin), "Admin", "Destek" (Support) or "Gözlemci" (Viewer).', null, null],
      [
        'admin-settings',
        'System Settings (Sistem Ayarları)',
        'The "Genel" (General) tab holds the maximum number of devices per partner and the session timeout; the "E-posta / SMTP" (Email / SMTP) tab holds the mail server settings the system uses to send email.',
        null,
        null,
      ],
      [
        'admin-integrations',
        'Integrations (Entegrasyonlar)',
        'Webhook subscriptions: when events happen (device online/offline, alarm, telemetry, firmware, assignment), a signed notification is sent to the configured address.',
        ['"Yeni Webhook" (New Webhook)', 'Delivery logs with "Detay" (Details)', '"Düzenle" (Edit), "Sil" (Delete)'],
        null,
      ],
      [
        'admin-dialog-webhook',
        'New Webhook (Yeni Webhook)',
        'Choose the webhook name, the target URL and the events to listen for. Every notification is signed with a secret key; the receiver verifies the signature to make sure the notification really came from AnimaIOT.',
        null,
        'Notifications that cannot be delivered are retried at intervals.',
      ],
      [
        'admin-integration-detail',
        'Webhook detail',
        'URL, secret key (masked), status, scope and events; delivery logs on the right.',
        ['Send a test notification with "Test Gönder" (Send Test)'],
        null,
      ],
      [
        'admin-audit-logs',
        'Activity Logs (Aktivite Logları)',
        'A record of administrative actions: date, user, action, target and IP address. This is where you find out who changed what, and when.',
        ['Search and sort'],
        null,
      ],
      ['admin-account', 'My Account (Hesabım)', 'Profile details of the signed-in user, and password change.', null, null],
    ],
  ],
];

/** Sık yapılan işler: [başlık, [adımlar]] */
export const FLOWS = [
  [
    'Onboarding a new partner',
    [
      'Admin panel → "Partnerler" (Partners) → "Yeni Partner" (New Partner): enter the details, copy the temporary password and click "Kaydet" (Save).',
      'Send the sign-in details to the partner. The partner signs in to the web panel at /partner/login and completes their tax and location details.',
      'Partnerler → the partner\'s "Detay" (Details) page → link their devices with "Cihaz Ata" (Assign Device).',
      'If needed, the partner sets their own thresholds on the Alarm Rules screen and gets the API key and webhook details from My Account → Integration tab.',
    ],
  ],
  [
    'Producing a new batch of devices and shipping them',
    [
      'Admin panel → "Cihazlar" (Devices) → "Yeni Cihaz" (New Device) → "Çoklu / Otomatik Üret" (Bulk / Auto Generate): enter the quantity, code prefix and hardware type.',
      'Collect the generated device codes and 6-character activation codes for label and box printing.',
      'If needed, apply a profile (e.g. "Standart HTTP — 15 dk" (Standard HTTP — 15 min)) with "Cihaz Konfigürasyonu" (Device Configuration).',
      'The farmer claims the device in the web panel under Devices → "Add Device" using the codes.',
    ],
  ],
  [
    'Rolling out a firmware update',
    [
      'Firmware → "Yeni Firmware" (New Firmware): enter the version, hardware type, release notes and file; add the expected SHA-256 value if you have it.',
      '"OTA Güncellemeleri" (OTA Updates) → "Yeni OTA Başlat" (Start New OTA): choose the version and set the target.',
      'In the "Zamanlama" (Schedule) step, for risky versions enter a gradual percentage (e.g. 10%), an auto-stop threshold and, optionally, a rollback version; if the threshold is exceeded, the rollout stops and the updated devices are rolled back automatically.',
      'Confirm and follow the progress on the "Detay" (Details) screen; if you see problems, cancel the rollout (optionally with the "Yeni sürümü almış cihazları geri döndür" (Roll back devices that received the new version) option).',
    ],
  ],
  [
    'Replacing the device on an animal',
    [
      'Farmer panel → Devices → click "Remove" on the old device\'s row to end the assignment.',
      'Add the new device to the farm with "Add Device" (if it is not there yet).',
      'Click "Assign" on the new device\'s row and choose the same animal.',
      "The chart on the animal's detail page shows readings from the old and the new device without a gap.",
    ],
  ],
  [
    'Tuning thresholds for a herd with frequent alarms',
    [
      'First check the chart on the animal detail page: are the values really out of range, or is the normal range different for this herd?',
      'For partner devices, update the thresholds on the Alarm Rules screen in the partner panel.',
      'If the change is needed for the whole platform, change the system default on the "Alarm Kuralları" (Alarm Rules) screen in the admin panel.',
    ],
  ],
  [
    'Replying to a partner support ticket',
    [
      'Admin panel → "Destek" (Support) → the ticket\'s "Detay" (Details).',
      'Set the status to "İşlemde" (In Progress), type your reply in the "Admin yanıtı" (Admin reply) field and click "Gönder" (Send).',
      'Once the issue is solved, set the status to "Çözüldü" (Resolved); the partner sees the reply in their own panel.',
    ],
  ],
];
