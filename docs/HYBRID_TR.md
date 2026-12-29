# FactoryTwin AI — Veri ve simülasyon kılavuzu

## Gerçek arşiv ve sentetik senaryo

| Veri katmanı | Kapsam | Ne ifade eder? |
|---|---:|---|
| EnAS kaynağı | 219.893 kayıt, 13 kayıt günü | Fiziksel otomasyon demonstratörünün geçmiş sensör ve aktüatör kayıtları |
| Türetilmiş çevrim | 2.773 çevrim | LS3→LS4→LS5→LS6→LS1→LS2→LS3 sensör kenarlarından çıkarılan tam güzergâhlar |
| Sentetik işlem | 27.730 olay | Robot, aktarma, ambalaj ve çıkış akışı |
| Sentetik telemetri | 59.259 kayıt | Simüle edilen süreler, motor akımı, vakum, sıcaklık, basınç ve ağırlık |
| Sentetik kalite | 2.773 kontrol | Varsayımsal kalite limitleri ve bekletme sonuçları |
| Sentetik duruş | 173 aralık | Simülasyonla üretilen duruşlar |

Kaynak veride barkod, benzersiz ürün kimliği, iş emri veya ambalaj telemetrisi yoktur. Bu alanlar senaryo için üretilir. Robot ve ambalaj, aynı kaynağa ait işlemlerin çakışmasını önleyen olay kuyruğuyla modellenir. Gerçek EnAS dosyası değiştirilmez.

## Model değerlendirmesi

- Gerçek EnAS kayıtları 10 saniyelik gözlemlenen pencerelerle değerlendirilir. Operatör hata işaretleri model girdisi değil, eğitim/değerlendirme etiketidir.
- Gerçek kayıtlar ve sentetik çevrimler için modeller ayrı eğitilir ve kronolojik test verisinde ölçülür.
- Gerçek Random Forest testinde precision %53,6, recall %93,8 ve F1 %68,2'dir. Isolation Forest karşılaştırma modelidir.
- Sentetik Random Forest, kontrollü testte enjekte edilen 84 anomalinin tamamını işaretlemiştir. Bu sonuç gerçek fabrika performansı değildir.
- Kalite kararları, senaryo için tanımlanan ağırlık, sıcaklık, basınç ve barkod kurallarına dayanır. Fiziksel arıza nedeni model tarafından doğrulanmaz.

## Ajan ve çıktılar

LangGraph akışı: izle → planla → doğrula → öner. Ajan yalnızca ölçüm kanıtına dayalı inceleme önerisi sunar; PLC komutu vermez.

- [Veri kataloğu](../data/README.md)
- [Gerçek EnAS model raporu](../reports/model_metrics.json)
- [Sentetik/hibrid model raporu](../reports/hybrid_metrics.json)
- [Ayrıntılı metodoloji](methodology.md)
- [Kurulum ve yeniden üretim](README_TR.md#mac-kurulumu)
- [Operatör kullanım kılavuzu](OPERATOR_TR.md)
- [Canlı üretim ekranı](https://dagaca.github.io/factorytwin-ai/)

Kaynak: [Operational data from industrial automation demonstrator EnAS](https://doi.org/10.5281/zenodo.4742256), CC BY 4.0.
