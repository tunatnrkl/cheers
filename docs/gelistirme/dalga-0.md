# Dalga 0 · Hazırlık

Tarih: 2026-12-08. Plan: [03-plan.md](03-plan.md) §4, "Dalga 0". Bu dalgada kod değişmedi; kayıt ve kural belgeleri güncellendi.

## Yapılanlar

| Madde | Durum | Nerede |
|---|---|---|
| 0.1 Brif güncellemesi | yapıldı | [`docs/ekip/KARARLAR.md`](../ekip/KARARLAR.md): "2026-12-08 · Kapsam değişikliği: yalnızca Duolingo yolu". Ürün sahibinin talimatları (yalnızca öğrenme yolu; tasarım kararı yok, canlı tasarım esas; soru ve onay beklenmez; commit serbest, push koordinatörde), seçilen 15 özellik ve dalgalar. |
| 0.1 Onay Ajanı değişmezleri | yapıldı | [`docs/ekip/ONAY-AJANI.md`](../ekip/ONAY-AJANI.md) "Değişmezler". Değişen: 1 (adresler → kaldırılan adresler statik yönlendirmeyle `/ogren/`'e, kırık bağlantı yok), 2 (koç ve kaldırılan sayfalar çıktı; spot, sözlük ve range **verisi**, ilerleme ve eski `pd-…` anahtarları korunur). Eklenen: 9 (canlı tasarım esas, görsel regresyon canlı tabana karşı), 10 (erişilebilirlik, axe 0). Aynen kalan: 18+ ve sorumlu oyun, hesap yok ve statik yayın, Türkçe, para ve ödül sınırları (madde 6'ya prompt'taki tam liste yazıldı), rakip eli, uydurma sayı yok. Kapı denetimine müfredat betikleri ve Playwright kanıtı eklendi. |
| 0.2 t5–t6 içerik kapısı (Kapı K) | **bu dalgada yapılmadı** | Koordinatör ayrı yürütüyor. KARARLAR kaydına "Kapı K ONAY almadan hiçbir dalga yayınlanmaz" notu yazıldı. |
| 0.3 Açık tasarım kapısının (Kapı I, `0e5a515`) kapanışı | yapıldı | KARARLAR: "Kapı I … kapanış: konusuz kaldı". Açık maddeler silinen alıştırma ekranına aitti; görsel dil Dalga 1 S5 ile canlıya döndü. |
| 0.4 Görsel taban | önceden alınmıştı | [`ekran/once/`](ekran/once/) (canlı dal `8bb0faf`'ın statik derlemesi, 390x844 ve 1440x900). Dalga 1 bu tabana göre ölçüldü ([dalga-1.md](dalga-1.md) §4). |

## Onay Ajanı

Dalga 0'ın kararı (değişmez güncellemesinin bağımsız onayı) koordinatör tarafından Onay Ajanı'yla alınacak. Bu belge yazılırken karar yok.

## Commit

- `a4990dd` Dalga 0: kapsam değişikliği kaydı, Onay Ajanı değişmezleri, Kapı I kapanışı; README ve HAFIZA yeni kapsamda.
