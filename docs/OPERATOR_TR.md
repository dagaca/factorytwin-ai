# FactoryTwin AI — Operatör kullanım kılavuzu

## Başlangıç

[İnteraktif üretim ekranını açın](https://dagaca.github.io/factorytwin-ai/) veya yerel uygulamada http://127.0.0.1:8501/hybrid adresine gidin. Yerel kurulum için [Türkçe kurulum rehberini](README_TR.md#mac-kurulumu) kullanın.

## Operasyon ekranları

- **Hat görünümü:** Açılışta arşiv saati otomatik ilerler. Oynat/duraklat, tarih, hız ve zaman çubuğu aynı 3D hatla ilişkilidir. Mavi istasyonlar sentetik; konveyör ve vakum tutucular gerçek EnAS sinyallerine bağlıdır.
- **Barkod:** örneğin `FT202102020002` yazıp Enter'a basın. Tam kod bulunursa ilgili arşiv tarihi ve giriş anına gidilir, hat oynatmaya başlar. Kısmi barkod veya iş emri yazıldığında eşleşmeler listelenir. Barkod klavye tipi okuyucu girdisi de kullanılabilir. Normal akış düğmesi otomatik takibe döndürür.
- **Üretim takibi:** seçili ana kadar çıkan ürünler, saatlik senaryo hedefi (105 adet/saat), vardiya A/B/C ve 50 adetlik sentetik iş emirleri.
- **Ürün izleme:** barkod, iş emri, tip, vardiya, zaman çizelgesi ve kaynak etiketi. Ürün tamamlanmadan kalite sonucu gösterilmez.
- **Duruşlar:** robot ve ambalajda simüle edilen duruşlar, süre, sebep ve barkod. Duruş sırasında 3D hareket durur. Gerçek veri boşlukları duruş sayılmaz. Makine dakikaları hat duruşu veya OEE değildir.
- **Kalite:** sentetik ağırlık hedefi Tip A=320 g, Tip B=385 g ±7 g; kapatma sıcaklığı 165–175 °C; kapatma basıncı 4,2–5,4 bar; barkod okunabilirliği. Limitler varsayımdır ve gerçek EnAS makine spesifikasyonu değildir. Uygunsuz kutu bekletme alanına yönlendirilir.
- **Alarmlar:** gerçek kaynak operatör ve model uyarıları, sentetik duruş ve kalite/model uyarıları ayrı. Ajan önerileri ölçüm kanıtına dayanır; fiziksel arıza teşhisi veya PLC komutu üretmez.

## Docs ve veri kapsamı

- Docs sekmesinde veri kaynakları, model değerlendirmeleri ve kurulum komutları yer alır.
- Tarihsel EnAS ölçümleri, türetilmiş çevrimler ve robot/ambalaj senaryosundan gelen sentetik kayıtlar ayrı gösterilir.
- Uygulama bir karar destek ve arşiv oynatma ortamıdır; canlı PLC bağlantısı yoktur.
- Veri mimarisi ve model ayrıntıları: [Veri ve simülasyon kılavuzu](HYBRID_TR.md).
- Tasarım kararları ve test kapsamı: [Tasarım incelemesi](DESIGN_REVIEW.md).

Kaynak: [Aalto EnAS veri seti](https://doi.org/10.5281/zenodo.4742256), CC BY 4.0.
