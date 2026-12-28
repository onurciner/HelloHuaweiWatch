# HelloWatch — Huawei Lite Wearable Uygulaması

Bu belge, projeyi derleyip saate kurmak için gereken **her adımı** anlatır. Hem insanlar hem de projeyi okuyan başka bir yapay zekâ asistanı tarafından doğrudan uygulanabilecek şekilde yazıldı.

> **Yapay zekâ asistanına not:** Şifreleri (`storePassword`, `keyPassword`) asla isteme, yazdırma veya dosyalara yazma; bunları kullanıcı DevEco Studio'da kendisi girer. AppGallery Connect girişini, kimlik doğrulamasını, sözleşme onaylarını ve dosya seçme/indirme pencerelerini kullanıcı yapar. Hesapta kayıt oluşturmadan (App ID, cihaz, sertifika, profil) önce kullanıcıdan onay al.

---

## 1. Özet

| Bilgi | Değer |
|---|---|
| Proje klasörü | `~/DevEcoStudioProjects/HelloHuaweiWatch` (eski adı `MyApplication`) |
| Uygulama adı | HelloWatch (saatte görünen ad: "Hello Watch") |
| Paket adı (bundleName) | `com.onurciner.hellowatch` |
| Model / dil | FA modeli, JS (`hml` / `css` / `js`) |
| Cihaz türü | `liteWearable` (`entry/src/main/config.json`) |
| SDK | `targetSdkVersion` / `compatibleSdkVersion`: `6.1.0(23)` (`build-profile.json5`) |
| Hedef saat | HUAWEI WATCH Air-C60 (lite wearable) |
| Saatin bağlı olduğu telefon | Android (Samsung Galaxy Z Fold6), Huawei Health + DevEco Assistant |
| Saat UDID | `F74AA36FCF5E8FEB4BF3ED7B5F34DE5553F32EF5C7557DDBC9E02B23A90C45F3` |

### Proje yapısı

```
HelloHuaweiWatch/
├── AppScope/app.json5                 # Uygulama adı, paket adı, sürüm
├── build-profile.json5                # Ürün ayarları + signingConfigs (imza)
├── entry/
│   ├── build-profile.json5            # "apiType": "faMode"
│   └── src/main/
│       ├── config.json                # deviceType: liteWearable, sayfalar
│       ├── js/MainAbility/
│       │   ├── app.js
│       │   ├── i18n/                  # en-US.json, zh-CN.json
│       │   └── pages/index/           # index.hml / index.css / index.js
│       └── resources/base/            # string.json, ikonlar
└── README.md
```

### Bu saat neden "lite wearable" ve bu neden önemli?

- Lite wearable saatler (GT/Fit/Watch Air serisi gibi) **tam HarmonyOS saatleri gibi Wi-Fi/hdc ile DevEco Studio'dan doğrudan kurulum desteklemez.**
- DevEco Studio 26.0.1+ yalnızca **çift modlu** (Ayarlar > Pil modu altında "Standart / Pil tasarrufu" seçimi olan) saatlere doğrudan paket gönderebilir. Bu saatte o seçenek **yok**.
- Bu yüzden kurulum **telefon üzerinden** yapılır: imzalı paket → Android telefon → DevEco Assistant → Huawei Health → saat.
- Gerçek cihazda yalnızca **elle imzalama** desteklenir. DevEco Studio'nun "Automatically generate signature" seçeneği kullanılmaz.

---

## 2. Gereken araçlar ve yolları (macOS)

| Araç | Yol |
|---|---|
| DevEco Studio | `/Applications/DevEco-Studio.app` |
| SDK | `/Applications/DevEco-Studio.app/Contents/sdk` |
| Node.js | `/Applications/DevEco-Studio.app/Contents/tools/node/bin` |
| hvigor (derleme) | `/Applications/DevEco-Studio.app/Contents/tools/hvigor/bin/hvigorw` |
| hdc | `/Applications/DevEco-Studio.app/Contents/sdk/default/openharmony/toolchains/hdc` (lite wearable için **kullanılmaz**) |
| adb (telefona dosya göndermek için) | `~/Library/Android/sdk/platform-tools/adb` |

Telefonda yüklü olması gerekenler:
- **Huawei Health** (`com.huawei.health`): saat bununla telefona eşli olmalı.
- **DevEco Assistant** (`com.huawei.deveco.assistant`): UDID'yi gösterir ve paketi saate kurar.

---

## 3. İmzalama: tek seferlik kurulum (YAPILDI)

Aşağıdakilerin hepsi **zaten yapıldı**. Yeniden yapılması gerekmez; yeni bir uygulama veya yeni bir saat için hangi adımların tekrarlanacağı [Bölüm 6](#6-yeni-bir-uygulama-veya-yeni-bir-saat-için-ne-tekrarlanır)'da.

### 3.1 Saatin UDID'sini almak

1. Saat, telefonda Huawei Health ile eşli ve bağlı olsun.
2. Telefonda **DevEco Assistant**'ı aç. **Lite Wearable** sekmesinde saat adı (`HUAWEI WATCH Air-C60`) ve **UDID** görünür; **Copy** ile kopyala.
3. UDID 64 karakterlik onaltılık bir değerdir. **Bluetooth adresi değildir.**

### 3.2 Anahtar ve CSR oluşturmak (DevEco Studio)

1. DevEco Studio'da **Build > Generate Key and CSR**.
2. Yeni bir key store oluştur, şifre ver, alias belirle.
3. Oluşan dosyalar (bu projede):
   - `~/huawei.p12`: özel anahtar deposu. **Alias: `key0`**
   - `~/huawei.csr`: sertifika imzalama isteği

> `huawei.p12` dosyasını ve şifresini kaybetme. Bütün uygulamaların imzası buna bağlı.

### 3.3 AppGallery Connect (AGC)

Adres: https://developer.huawei.com/consumer/en/service/josp/agc/index.html

Ön koşullar (hesap düzeyinde, bir kez):
- Huawei geliştirici hesabıyla giriş yapılmış olmalı.
- **Kimlik doğrulaması** (Identity verification) tamamlanmış olmalı. Bu yapılmadan "Apps and atomic services" ve sertifika sayfaları açılmaz. Onay 1–2 iş günü sürebilir.
- **AppGallery Connect Service Agreement** onaylanmış olmalı (güncellendiğinde tekrar sorar).

Tüm kayıtlar **Certificates, app IDs, and profiles** menüsü altında oluşturulur:

#### a) App ID
- **App IDs > New**
- App type: **HarmonyOS app**
- App name: `HelloWatch`
- App package name: `com.onurciner.hellowatch`. Bu ad, `AppScope/app.json5` ve `entry/src/main/config.json` içindeki `bundleName` ile **birebir aynı olmalı**.
- Level-1 app category: **App**
- Next > Project: mevcut **HelloWorld** projesi seçildi > OK > (ek yetenek açılmadı) **OK**
- Oluşan App ID: `6917625710354819159`

#### b) Cihaz
- **Devices > Add device**
- Name: `MyWatch`
- Type: **Sports watch**. AGC'de *lite wearable* = **Sports watch**, tam HarmonyOS saati = *Smart watch*. Yanlış tür seçilirse profil saatte çalışmaz.
- UDID: 3.1'deki değer
- **Submit**

#### c) Debug sertifikası
- **Certificates > New certificate**
- Certificate name: `HelloWatchDebug`
- Certificate type: **Debug certificate**
- CSR file: **Select** ile `~/huawei.csr`. Bu adım bir işletim sistemi dosya penceresi açar; **kullanıcı seçer**.
- **Submit**. Geçerlilik: **2027-12-28**'e kadar.
- Satırdaki **Download** ile indir → `~/HelloWatchDebug.cer`

#### d) Debug profili
- **Profiles > Add**
- App name: **HelloWatch** (paket adı otomatik gelir)
- Profile name: `HelloWatchDebugProfile`
- Type: **Debug**
- Certificate: **HelloWatchDebug**
- Device: **MyWatch**
- **Add**. Çıkan "sertifika parmak izini proje ayarlarıyla ilişkilendir" mesajı yalnızca AGC bulut servisleri için gerekir; saate kurulum için **gerekmez**.
- Satırdaki **Download** ile indir → `~/HelloWatchDebugProfileDebug.p7b`

Profilin içeriğini doğrulamak için (paket adı + UDID):

```bash
openssl cms -verify -noverify -inform DER -in ~/HelloWatchDebugProfileDebug.p7b 2>/dev/null | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['type'],d['bundle-info']['bundle-name'],d['debug-info']['device-ids'])"
```

Beklenen çıktı: `debug com.onurciner.hellowatch ['F74AA36F…90C45F3']`

### 3.4 İmzayı projeye tanımlamak (DevEco Studio)

1. **File > Project Structure > Signing Configs**
2. **Automatically generate signature** işaretini **kaldır**.
3. Doldur:

| Alan | Değer |
|---|---|
| Store file | `/Users/onurciner/huawei.p12` |
| Store password | *(kullanıcı girer)* |
| Key alias | `key0` |
| Key password | *(kullanıcı girer)* |
| Sign alg | `SHA256withECDSA` |
| Profile file | `/Users/onurciner/HelloWatchDebugProfileDebug.p7b` |
| Certpath file | `/Users/onurciner/HelloWatchDebug.cer` |

4. **Apply > OK**. DevEco Studio bunu `build-profile.json5` içindeki `app.signingConfigs` altına `"name": "default"` olarak yazar. Şifreler şifrelenmiş halde saklanır. **Bu alanları elle düzenleme.**

---

## 4. Derleme

Komut satırından (proje kökünde):

```bash
export DEVECO_SDK_HOME=/Applications/DevEco-Studio.app/Contents/sdk
export PATH=/Applications/DevEco-Studio.app/Contents/tools/node/bin:$PATH
/Applications/DevEco-Studio.app/Contents/tools/hvigor/bin/hvigorw assembleHap --mode module -p product=default -p buildMode=debug --no-daemon
```

Ya da DevEco Studio'da **Build > Build Hap(s)/APP(s) > Build Hap(s)**.

Çıktılar (`entry/build/default/outputs/default/`):

| Dosya | Açıklama |
|---|---|
| `entry-default-signed.hap` | **Saate kurulacak dosya bu** |
| `entry-default-unsigned.hap` | İmzasız; saat kabul etmez |
| `bin/entry-default-signed.bin` | İmzalı lite wearable ikili dosyası (hap'in içinde) |

Notlar:
- `signingConfigs` boşsa derleme "Will skip sign" uyarısı verir ve yalnızca imzasız dosya üretir.
- `WARN - can not sign bin with codesign` uyarısı zararsızdır; paket yine imzalanır ve saatte çalıştığı doğrulandı.
- `.hap` / `.zip` dosyasının uzantısını `.bin` yapmak işe yaramaz; imzalamayı hvigor halleder.

---

## 5. Saate kurulum

### 5.1 Paketi telefona göndermek

> **En önemli nokta:** DevEco Assistant, kurulabilecek paketleri **yalnızca telefondaki `/sdcard/haps/` klasöründen** listeler. Dosya `Download` (İndirilenler) klasöründe olursa Apps > Install ekranı **bomboş/beyaz** görünür.

Telefon adb ile bağlıysa (USB veya kablosuz hata ayıklama):

```bash
~/Library/Android/sdk/platform-tools/adb devices -l
```

```bash
~/Library/Android/sdk/platform-tools/adb push entry/build/default/outputs/default/entry-default-signed.hap /sdcard/haps/HelloWatch-signed.hap
```

adb yoksa dosyayı USB/dosya aktarımıyla telefondaki **`haps`** klasörüne (dahili depolamanın kökünde) kopyala; klasör yoksa oluştur.

### 5.2 DevEco Assistant ile kurmak

1. **Huawei Health**'i aç ve arka planda açık bırak. Kapalı veya uykudaysa kurulum hiçbir şey yapmadan takılabilir.
2. **DevEco Assistant**'ı aç. **Lite Wearable** sekmesinde saat adı ve UDID görünmeli.
3. **Apps**'e dokun. **Install** sekmesinde `HelloWatch-signed.hap` listelenir; görünmüyorsa uygulamayı kapatıp yeniden aç.
4. Satırdaki **Install**'a bas. Saati telefona yakın tut.
5. Saatin uygulama listesinden **HelloWatch**'ı aç.

Kaldırmak için: DevEco Assistant > Apps > **Uninstall** sekmesi.
Hata ayrıntıları için: DevEco Assistant > **Logs**.

### 5.3 Güncelleme (kod değiştikten sonra)

Bölüm 3 tekrarlanmaz. Sadece:
1. Derle (Bölüm 4).
2. `/sdcard/haps/` klasörüne yeniden gönder (Bölüm 5.1).
3. DevEco Assistant > Apps > Install (Bölüm 5.2).

Saate yeni bir sürüm olarak kurulabilmesi için gerekirse `AppScope/app.json5` ve `config.json` içindeki `versionCode` değerini artır.

---

## 6. Yeni bir uygulama veya yeni bir saat için ne tekrarlanır?

| Öğe | Yeni uygulamada | Yeni saatte |
|---|---|---|
| Kimlik doğrulaması, sözleşme | Tekrarlanmaz | Tekrarlanmaz |
| `huawei.p12` + `huawei.csr` | **Aynısı kullanılır** | Aynısı kullanılır |
| Debug sertifikası (`HelloWatchDebug.cer`) | **Aynısı kullanılır** | Aynısı kullanılır |
| Cihaz kaydı (MyWatch) | Aynısı kullanılır | **Yeni cihaz eklenir** (yeni UDID, tür: Sports watch) |
| App ID | **Yeni oluşturulur** (yeni paket adı) | Aynısı |
| Debug profili (.p7b) | **Yeni oluşturulur** (yeni App ID + aynı sertifika + cihaz) | **Yeniden oluşturulur / düzenlenir** (Edit device ile saat eklenir) ve yeniden indirilir |
| Signing Configs | Aynı .p12 ve .cer, **yeni .p7b** | Yeni .p7b |

Yeni uygulama için kısa yol:
1. Yeni projenin `bundleName`'ini belirle (ör. `com.onurciner.yeniuygulama`).
2. AGC: **App IDs > New** (bu paket adıyla) → **Profiles > Add** (Debug, HelloWatchDebug sertifikası, MyWatch cihazı) → .p7b'yi indir.
3. Yeni projede Signing Configs: aynı `huawei.p12`, `key0`, aynı `.cer`, **yeni `.p7b`**.
4. Derle → `/sdcard/haps/` → DevEco Assistant > Install.

---

## 7. Sık karşılaşılan sorunlar

| Belirti | Sebep / Çözüm |
|---|---|
| AGC'de "Verify your identity to get started" | Hesap kimlik doğrulaması yapılmamış. Kullanıcı yapmalı; onay 1–2 iş günü. |
| AGC'de sözleşme penceresi | Güncellenmiş Service Agreement'ı kullanıcı onaylamalı. |
| DevEco Assistant > Apps > Install **bembeyaz** | Paket `/sdcard/haps/` klasöründe değil. Oraya kopyala, uygulamayı yeniden aç. |
| Kurulum başlıyor ama ilerlemiyor | Huawei Health kapalı veya uykuda. Aç, arka planda bırak; saati yaklaştır. |
| "Will skip sign … No signingConfigs" | Bölüm 3.4 yapılmamış. |
| Kurulumda imza/profil hatası | Profildeki paket adı veya UDID uyuşmuyor ya da cihaz türü "Smart watch" seçilmiş. Bölüm 3.3'teki `openssl` komutuyla kontrol et. |
| **Error 40** | Genelde API sürümü uyuşmazlığı: saat, `compatibleSdkVersion`'daki sürümü desteklemiyor. `build-profile.json5`'te sürümü düşürmeyi dene. |
| `hdc list targets` boş | Lite wearable için normal; hdc kullanılmaz. |

---

## 8. Kaynaklar

- DevEco Studio — Gerçek cihazda çalıştırma: https://developer.huawei.com/consumer/en/doc/doccenter-deveco-studio/ide-run-device/
- AppGallery Connect — HarmonyOS uygulaması oluşturma: https://developer.huawei.com/consumer/en/doc/app/agc-help-create-app-0000002247955506
- Running Lite Wearable Apps on Huawei GT Devices: https://medium.com/huawei-developers/running-lite-wearable-apps-on-huawei-gt-devices-d4d26db1251c
- Error 40 installing Lite Wearable hap: https://forums.developer.huawei.com/forumPortal/en/topic/0201202047517553128
- Wear Engine (telefon ↔ saat iletişimi): https://developer.huawei.com/consumer/en/doc/connectivity-guides/dev-process-0000001051058039
