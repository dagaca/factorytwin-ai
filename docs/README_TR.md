# FactoryTwin AI — Üretim Kontrol Merkezi v1.6.1

## Ekran nasıl kullanılır?
- **Hat görünümü:** Açılışta arşiv saati otomatik ilerler. Oynat/duraklat, tarih, hız ve zaman çubuğu aynı 3D hatla ilişkilidir. Mavi istasyonlar sentetik; konveyör ve vakum tutucular gerçek EnAS sinyallerine bağlıdır.
- **Barkod:** örneğin `FT202102020002` yazıp Enter'a basın. Tam kod bulunursa ilgili arşiv tarihi ve giriş anına gidilir, hat oynatmaya başlar. Kısmi barkod veya iş emri yazıldığında eşleşmeler listelenir. Barkod klavye tipi okuyucu girdisi de kullanılabilir. Normal akış düğmesi otomatik takibe döndürür.
- **Üretim takibi:** seçili ana kadar çıkan ürünler, saatlik senaryo hedefi (105 adet/saat), vardiya A/B/C ve 50 adetlik sentetik iş emirleri.
- **Ürün izleme:** barkod, iş emri, tip, vardiya, zaman çizelgesi ve kaynak etiketi. Ürün tamamlanmadan kalite sonucu gösterilmez.
- **Duruşlar:** robot ve ambalajda simüle edilen duruşlar, süre, sebep ve barkod. Duruş sırasında 3D hareket durur. Gerçek veri boşlukları duruş sayılmaz. Makine dakikaları hat duruşu veya OEE değildir.
- **Kalite:** sentetik ağırlık hedefi Tip A=320 g, Tip B=385 g ±7 g; kapatma sıcaklığı 165–175 °C; kapatma basıncı 4,2–5,4 bar; barkod okunabilirliği. Limitler varsayımdır ve gerçek EnAS makine spesifikasyonu değildir. Uygunsuz kutu bekletme alanına yönlendirilir.
- **Alarmlar:** gerçek kaynak operatör ve model uyarıları, sentetik duruş ve kalite/model uyarıları ayrı. Ajan önerileri ölçüm kanıtına dayanır; fiziksel arıza teşhisi veya PLC komutu üretmez.

## Veri mimarisi
EnAS kaynağı 13 gün, 219.893 orijinal zaman damgalı kayıt. LS3→LS4→LS5→LS6→LS1→LS2→LS3 tam sensör kenarı sırasından 2.773 çevrim çıkarılmıştır. Benzersiz ürün kimliği kaynakta yoktur. Barkod, iş emri, vardiya, kalite, robot/ambalaj telemetrisi ve çıkış durumu sentetik varsayımlardır. Tip A/B kaynak PV değerine göre atanmış kurgusal ürün tipidir. Sentetik robot ve ambalaj tek kaynaklı, çakışmasız olay kuyruğudur. Sentetik veri asıl EnAS CSV'ini değiştirmez.

- `data/processed/synthetic_events.csv`: zaman sıralı operasyon olayları.
- `synthetic_telemetry.csv`: yaklaşık 1 saniye aralık ve kritik olay örnekleri, motor akımı, vakum, sıcaklık, basınç, ağırlık, barkod sonucu.
- `synthetic_quality.csv`: limitlere göre kalite sonuçları.
- `synthetic_downtime.csv`: başlangıç/bitiş, süre, sebep, barkod.
- `reports/hybrid_metrics.json`: gerçek model ile kontrollü sentetik model karşılaştırması.
Sentetik Random Forest ve Isolation Forest ayrı tarih testinde değerlendirilmiştir. Sentetik anomali etiketi, planlanan arıza enjeksiyonudur; gerçek performans olarak yorumlanmaz. Model kalibrasyon eşiği yalnızca kalibrasyon verisinden gelir. Kalite kuralı modelden ayrıdır.

## Mac kurulumu
Python 3.11–3.13 (önerilen: 3.12) ve Git ile yeni kurulum için şu komutları çalıştırın. Çalışma klasörünü siz seçebilirsiniz:
```bash
git clone https://github.com/dagaca/factorytwin-ai.git
cd factorytwin-ai
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[dev]'
factorytwin serve
```
ZIP arşivini zaten indirdiyseniz arşivi açın, `pyproject.toml` dosyasının bulunduğu proje klasöründe terminal açın ve `python3 -m venv .venv` adımından başlayın; ilk iki komutu tekrar çalıştırmayın.

Tarayıcı: **http://127.0.0.1:8501/hybrid**. Eski EnAS kaynak dashboard'ı / adresinde.
Yerel Qwen:
```bash
python -m pip install -e '.[local-llm]'
factorytwin download-model
factorytwin serve --model-path models/qwen2.5-0.5b-instruct-q4_k_m.gguf
```
Veri ve modelleri yeniden üretmek:
```bash
factorytwin train
factorytwin hybrid-simulate
npm ci
npm run build:hybrid
factorytwin hybrid-build
```
## GitHub Pages

[Canlı demo](https://dagaca.github.io/factorytwin-ai/) mevcut GitHub deposunun main /docs dizininden yayımlanır. Yerel kurulum yapmak için yeni bir GitHub deposu oluşturmanız gerekmez. Statik demo Python veya Qwen çalıştırmaz; yerel ajan için yukarıdaki kurulum gerekir. Kaynak atfı korunmalıdır: https://doi.org/10.5281/zenodo.4742256 (CC BY 4.0).

## Dokümantasyon
Operatör ekranındaki Docs sekmesi veya bağımsız `docs/documentation.html` sayfası gerçek/sentetik veri kaynaklarını, örnek kayıtları, model sonuçlarını, ajan akışını ve kurulum komutlarını gösterir. Yerel adres: http://127.0.0.1:8501/documentation. GitHub Pages üzerinde /documentation.html.

Tasarım kararları ve doğrulanan kullanım senaryoları `docs/DESIGN_REVIEW.md` dosyasında.

**v1.6.1:** Hat görünümü, Üretim takibi, Ürün izleme, Duruşlar, Kalite kontrol, Alarmlar ve Docs aynı ana menüde ayrı sekmelerdir. Tek `docs/hybrid.html` dosyası yeterlidir.
