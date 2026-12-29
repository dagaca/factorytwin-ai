(() => {
  "use strict";
  const DATA = JSON.parse(document.getElementById("data").textContent),
    M = DATA.meta;
  const T = {
    overview: ["Hat görünümü", "Line overview"],
    alarms: ["Alarmlar", "Alerts"],
    models: ["Model analizi", "Model analysis"],
    historical: ["Arşiv + senaryo", "Archive + scenario"],
    plant: ["Parça taşıma ve ambalaj", "Part handling & packing"],
    title: [
      "Zamana bağlı üretim dijital ikizi",
      "Time-synchronized production digital twin",
    ],
    subtitle: [
      "Gerçek sensör kayıtları ve zaman uyumlu robot, ambalaj, ürün çıkışı senaryosu.",
      "Recorded sensor data and time-aligned robot, packing and outfeed scenario.",
    ],
    source: ["Açık araştırma verisi", "Open research data"],
    clock: ["Hat zamanı", "Line clock"],
    day: ["Kayıt tarihi", "Recording date"],
    speed: ["Oynatma hızı", "Playback speed"],
    play: ["▶ Oynat", "▶ Play"],
    pause: ["Ⅱ Duraklat", "Ⅱ Pause"],
    nextAlarm: ["Sonraki uyarı →", "Next alert →"],
    realLegend: ["Gerçek EnAS sinyali", "Actual EnAS signal"],
    simLegend: ["Sentetik genişletme", "Synthetic extension"],
    warningLegend: ["İnceleme gerekli", "Review recommended"],
    gapNote: [
      "Kayıt boşluklarında gerçek durum bilinmiyor.",
      "Recorded equipment state is unknown during gaps.",
    ],
    motors: ["Aktif konveyör", "Active conveyors"],
    actualNow: ["Gerçek kayıt · seçili an", "Recorded · selected instant"],
    circuits: ["Tamamlanan çevrim", "Completed circuits"],
    inferred: ["Sensör sırasından çıkarım", "Inferred from sensor sequence"],
    packaged: ["Ambalajlı ürün", "Packed products"],
    holding: ["Kalite bekletme", "Quality holds"],
    scenarioNow: [
      "Sentetik · seçili ana kadar",
      "Synthetic · up to current time",
    ],
    line: ["Üretim hattı", "Production line"],
    lineHelp: [
      "EnAS C3–C4–C5–C6–C1–C2–C3; sonra robotlu ambalaj ve çıkış.",
      "EnAS C3–C4–C5–C6–C1–C2–C3, then robotic packing and outfeed.",
    ],
    reset: ["Genel görünüm", "Overview"],
    packCamera: ["Ambalaja yaklaş", "Focus packing"],
    robotCamera: ["Robota yaklaş", "Focus robot"],
    illustrative: ["3D · sensör temelli akış", "3D · sensor-based flow"],
    simZone: ["Mavi alan · sentetik", "Blue area · synthetic"],
    fallback: [
      "3D açılamadı; zaman çizelgesi ve hat durumları kullanılabilir.",
      "3D unavailable; timeline and station states remain usable.",
    ],
    orbit: [
      "Sürükle: döndür · Kaydır: yakınlaştır",
      "Drag: rotate · Scroll: zoom",
    ],
    recordedRoute: ["Gerçek hat", "Recorded line"],
    extensionRoute: ["Sentetik devam", "Synthetic extension"],
    actualGeometry: [
      "Geometri temsili; ürün kimliği ve ara konum sensör sırasından çıkarılır. Robot ve ambalaj verileri simüle edilmiştir.",
      "Illustrative geometry; part identity and intermediate positions are inferred. Robot and packing data are simulated.",
    ],
    trace: ["Ürün takibi", "Product tracking"],
    selectedProduct: ["Seçili ürün", "Selected product"],
    virtualId: ["Sanal ID", "Virtual ID"],
    product: ["Çevrim seç", "Select cycle"],
    restartProduct: [
      "↺ Seçili ürünü baştan oynat",
      "↺ Replay selected product from start",
    ],
    routeDuration: ["Gerçek çevrim süresi", "Recorded circuit time"],
    packDuration: ["Ambalaj süresi", "Packing time"],
    events: ["Ürün hareketleri", "Product movements"],
    alarmNow: ["Bu andaki uyarı", "Current alert"],
    inspect: ["Uyarıları incele", "Review alerts"],
    equipment: ["Seçili ekipman", "Selected equipment"],
    gantt: ["Ürün zaman çizelgesi", "Product timeline"],
    ganttHelp: [
      "Aynı saat üzerinde gerçekleşen sensör geçişleri ve simüle edilen operasyonlar.",
      "Observed sensor transitions and simulated operations on one clock.",
    ],
    alarmList: ["Alarm kayıtları", "Alert records"],
    alarmHelp: [
      "Gerçek model uyarıları ve sentetik test uyarıları birbirinden ayrıdır.",
      "Actual model flags and synthetic test flags are separate.",
    ],
    all: ["Tümü", "All"],
    real: ["Gerçek kayıt", "Recorded"],
    sim: ["Sentetik", "Synthetic"],
    time: ["Zaman", "Time"],
    origin: ["Veri kaynağı", "Data origin"],
    machine: ["Ekipman", "Equipment"],
    finding: ["İnceleme nedeni", "Review reason"],
    investigation: ["Kanıt ve kontrol önerisi", "Evidence & check"],
    agentRun: ["İnceleme ajanını çalıştır", "Run investigation agent"],
    modelTitle: ["Model karşılaştırması", "Model comparison"],
    modelHelp: [
      "Gerçek model performansı ve sentetik senaryonun test performansı ayrı değerlendirilir.",
      "Actual model performance and synthetic scenario test performance are evaluated separately.",
    ],
    method: ["Mimari ve veri ayrımı", "Architecture & provenance"],
    step1: ["01 · Gerçek olay akışı", "01 · Recorded event stream"],
    step1text: [
      "13 gün, 219.893 ölçüm. LS sensörlerinin yükselen kenarlarında tam tur yakalanır; benzersiz parça kimliği kaynakta yoktur.",
      "13 days, 219,893 snapshots. Complete circuits are detected from rising LS edges; no source part IDs.",
    ],
    step2: [
      "02 · Olay tabanlı sentetik genişletme",
      "02 · Event-based synthetic extension",
    ],
    step2text: [
      "C3 dönüşü robotu tetikler. Tek robot ve tek ambalaj kaynağı, kuyruk, gecikme ve sıcaklık senaryoları sabit tohumla oluşturulur.",
      "C3 return triggers robot. One robot and one packing resource, queues, delays and temperature scenarios generated with a fixed seed.",
    ],
    step3: ["03 · Ayrı modeller ve ajan", "03 · Separate models & agent"],
    step3text: [
      "Gerçek model değiştirilmeden korunur. Sentetik model kendi normal eğitim ve test verisinde değerlendirilir; ajan kayıt kanıtıyla öneri üretir.",
      "Actual model remains unchanged. Synthetic model is evaluated on its own normal training and test data; agent advises from recorded evidence.",
    ],
    footer: [
      "EnAS gerçek arşiv · sentetik uzantı · canlı PLC bağlantısı yok · senaryo sonucu gerçek fabrika sonucu değildir.",
      "EnAS historical archive · synthetic extension · no live PLC · scenario result is not a real factory outcome.",
    ],
    noRecord: ["Kayıt yok", "No record"],
    recent: ["Son kayıt", "Last observation"],
    seconds: ["sn", "s"],
    noCycle: ["Bu tarihte tam çevrim yok", "No complete circuit on this date"],
    before: ["Henüz giriş yapmadı", "Not yet entered"],
    feed: ["Giriş bandında", "On infeed"],
    route: [
      "Gerçek sensörler arasında ilerliyor",
      "Moving between recorded sensors",
    ],
    queueRobot: ["Robot bekliyor", "Waiting for robot"],
    approach: ["Robot yaklaşıyor", "Robot approaching"],
    grip: ["Robot ürünü tutuyor", "Robot gripping part"],
    carry: ["Robot ürünü taşıyor", "Robot carrying part"],
    place: ["Robot ürünü bırakıyor", "Robot placing part"],
    transfer: ["Ambalaj giriş bandında", "On packing infeed"],
    queuePack: ["Ambalaj sırası bekliyor", "Waiting for packing"],
    insert: ["Ürün kutuya giriyor", "Part entering carton"],
    seal: ["Kutu kapatma devam ediyor", "Carton sealing"],
    output: ["Kutu çıkış bandında", "Carton on outfeed"],
    hold: ["Kalite bekletme · senaryo", "Quality hold · scenario"],
    done: ["Ambalaj tamamlandı · senaryo", "Packing complete · scenario"],
    normal: ["Uyarı yok", "No alert"],
    realMarker: [
      "Kaynak operatör hata işareti",
      "Source operator fault marker",
    ],
    realModel: ["Gerçek model inceleme uyarısı", "Actual model review flag"],
    simModel: [
      "Sentetik model inceleme uyarısı",
      "Synthetic model review flag",
    ],
    simHold: ["Sentetik kalite bekletme", "Synthetic quality hold"],
    sourceFault: [
      "Kaynak hata işareti; fiziksel neden kesinleşmedi.",
      "Source error marker; physical cause unverified.",
    ],
    simFault: [
      "Senaryo etiketi (üretilmiş, gerçek arıza değil)",
      "Scenario label (generated, not an actual failure)",
    ],
    noFault: ["Normal senaryo", "Normal scenario"],
    robot_delay: ["Robot hareket gecikmesi", "Robot movement delay"],
    pack_jam: ["Ambalaj sıkışması", "Packing jam"],
    seal_temp: ["Kapatma sıcaklık sapması", "Sealing temperature deviation"],
    noAlerts: ["Bu tarihte uyarı yok.", "No alerts on this date."],
    actual: ["Gerçek", "Recorded"],
    synthetic: ["Sentetik", "Synthetic"],
    sensor: ["Konum sensörü", "Position sensor"],
    motor: ["Motor komutu", "Motor command"],
    active: ["Aktif", "Active"],
    idle: ["Bekliyor", "Idle"],
    detected: ["Parça algılandı", "Part detected"],
    notDetected: ["Parça algılanmadı", "Part not detected"],
    vacuum: ["Vakum", "Vacuum"],
    noSelection: ["Uyarı seçin", "Select an alert"],
    candidate: ["Öne çıkan ölçüm", "Inspection candidate"],
    observed: ["Ölçülen", "Observed"],
    baseline: ["Geçmiş tipik değer", "Historical reference"],
    notCause: [
      "Bu bir neden-sonuç kanıtı değildir.",
      "This is not causal evidence.",
    ],
    agentOffline: ["Yerel kural tabanlı inceleme", "Local rule-based review"],
    agentVerified: [
      "Ajan grafiği · kanıt doğrulandı",
      "Agent graph · evidence verified",
    ],
    agentError: ["Yerel ajan erişilemedi.", "Local agent unavailable."],
    precision: ["Kesinlik", "Precision"],
    recall: ["Yakalama", "Recall"],
    f1: ["F1", "F1"],
    realModelTitle: [
      "Gerçek veri · Random Forest",
      "Recorded data · Random Forest",
    ],
    realModelInfo: [
      "Sonraki gerçek test pencerelerinde, operatör hata etiketlerine göre. 10 saniyelik pencereler.",
      "Later real test windows against operator annotations. 10-second windows.",
    ],
    simModelTitle: [
      "Sentetik veri · Isolation Forest",
      "Synthetic data · Isolation Forest",
    ],
    simModelInfo: [
      "Sentetik normal çevrimlerle öğrenme, ayrı tarih testi. Bu sonuç gerçek makine başarımı değildir.",
      "Learned from synthetic normal cycles, tested on later dates. Not real machine performance.",
    ],
    test: ["Test", "Test"],
    flags: ["Uyarı", "Flags"],
    sourceRows: ["Ölçüm", "Observations"],
    inferredCycles: ["Çıkarılan çevrim", "Inferred circuits"],
    unknown: ["Bilinmiyor", "Unknown"],
    C1: ["C1", "C1"],
    C2: ["C2", "C2"],
    C3: ["C3 · Giriş/dönüş", "C3 · Entry/return"],
    C4: ["C4", "C4"],
    C5: ["C5", "C5"],
    C6: ["C6", "C6"],
    J1: ["J1 · Vakum", "J1 · Vacuum"],
    J2: ["J2 · Vakum", "J2 · Vacuum"],
    "IN-01": ["Giriş bandı", "Infeed"],
    R1: ["Robot", "Robot"],
    "OUT-01": ["Aktarma bandı", "Transfer belt"],
    "PKG-01": ["Ambalaj", "Packing"],
    "OUT-02": ["Ürün çıkışı", "Outfeed"],
    stageFeed: ["Giriş", "Infeed"],
    stageReal: ["Gerçek sensör turu", "Recorded sensor circuit"],
    stageRobot: ["Robot taşıma", "Robot transfer"],
    stageTransfer: ["Aktarma bandı", "Transfer conveyor"],
    stageWait: ["Ambalaj bekleme", "Packing queue"],
    stagePack: ["Ambalaj / kapatma", "Packing / sealing"],
    stageOut: ["Çıkış", "Outfeed"],
    sealTemperature: ["Kapatma sıcaklığı", "Sealing temperature"],
    robotTime: ["Robot çevrim süresi", "Robot cycle duration"],
    transferTime: ["Aktarma süresi", "Transfer duration"],
    packTime: ["Ambalaj süresi", "Packing duration"],
    packWait: ["Ambalaj bekleme süresi", "Packing queue duration"],
  };
  Object.assign(T, {
    lineName: ["Hat 01 · EnAS", "Line 01 · EnAS"],
    siteName: ["Parça taşıma & ambalaj", "Part handling & packing"],
    operations: ["Operasyonlar", "Operations"],
    production: ["Üretim takibi", "Production"],
    trace: ["Ürün izleme", "Product trace"],
    downtime: ["Duruşlar", "Downtime"],
    quality: ["Kalite kontrol", "Quality"],
    project: ["Proje", "Project"],
    about: ["Proje bilgisi", "Project information"],
    dataScope: ["Veri kapsamı", "Data scope"],
    scopeText: [
      "EnAS ölçümleri gerçek arşivdir. Robot, ambalaj, kalite, barkod ve iş emirleri sentetik senaryodur.",
      "EnAS measurements are historical records. Robot, packing, quality, barcodes and work orders are synthetic.",
    ],
    lineEyebrow: ["ÜRETİM / KONTROL MERKEZİ", "MANUFACTURING / CONTROL CENTER"],
    overview: ["Hat görünümü", "Line overview"],
    title: ["Üretim kontrol merkezi", "Production control center"],
    subtitle: [
      "Hattı gerçek zaman çizelgesinde izleyin, ürünü barkodla bulun.",
      "Follow the line on one time axis and locate products by barcode.",
    ],
    searchLabel: ["Barkod / ürün ara", "Search barcode / product"],
    searchPlay: ["Bul ve oynat", "Find & play"],
    searchExample: ["Örnek barkod", "Example barcode"],
    searchMissing: [
      "Barkod bulunamadı. Tarih dahil tam kodu yazın.",
      "Barcode not found. Enter the full code including date.",
    ],
    shift: ["Vardiya", "Shift"],
    normalFlow: ["Normal akış", "Normal flow"],
    running: ["Akış ilerliyor", "Replay running"],
    paused: ["Duraklatıldı", "Paused"],
    outputQty: ["Tamamlanan ürün", "Completed products"],
    goodQty: ["Uygun ürün", "Accepted products"],
    holdQty: ["Kalite bekletme", "Quality holds"],
    wip: ["Hattaki ürün", "Work in progress"],
    simToday: ["Senaryo · seçili ana kadar", "Scenario · to current time"],
    wipHelp: [
      "Giriş yapmış, çıkışı tamamlanmamış",
      "Entered, not yet dispatched",
    ],
    stoppedTime: ["Duruş süresi", "Downtime"],
    machineMinutes: ["Senaryo · makine dakikası", "Scenario · machine-minutes"],
    review: ["İnceleme", "Review"],
    realZone: ["EnAS · sensör kayıtları", "EnAS · sensor records"],
    simZone: ["Mavi · sentetik istasyonlar", "Blue · simulated stations"],
    lineHelp: [
      "Gerçek sensör akışı ve aynı saate bağlı robotlu paketleme",
      "Recorded sensor flow and time-aligned robotic packaging",
    ],
    tracking: ["Anlık ürün takibi", "Current product tracking"],
    trackingHelp: [
      "Akış otomatik takip edilir.",
      "Flow is followed automatically.",
    ],
    autoTrack: ["Otomatik takip", "Auto follow"],
    barTrack: ["Barkod takibi", "Barcode follow"],
    order: ["İş emri", "Work order"],
    productType: ["Ürün tipi", "Product type"],
    typeA: ["Tip A", "Type A"],
    typeB: ["Tip B", "Type B"],
    barcode: ["Barkod", "Barcode"],
    openTrace: ["Ürünün kayıtlarını incele", "View product record"],
    equipmentStatus: ["Ekipman durumu", "Equipment status"],
    recentAlerts: ["Son uyarılar", "Recent alerts"],
    seeAll: ["Tümünü gör", "View all"],
    hourly: ["Saatlik üretim", "Hourly output"],
    hourlyHelp: [
      "Uygun ve bekletilen paketler · sentetik hedef",
      "Accepted & held packs · synthetic target",
    ],
    recentProducts: ["Son çıkan ürünler", "Latest outputs"],
    recentProductsHelp: [
      "Barkoda tıklayarak ürün kaydını açın.",
      "Click a barcode to open its record.",
    ],
    result: ["Sonuç", "Result"],
    good: ["Uygun", "Accepted"],
    held: ["Bekletme", "Hold"],
    shiftSummary: ["Vardiya özeti", "Shift summary"],
    target: ["Hedef", "Target"],
    started: ["Giriş yapan", "Entered"],
    progressLabel: ["İlerleme", "Progress"],
    orders: ["İş emirleri", "Work orders"],
    ordersHelp: [
      "Senaryoda her iş emri 50 adetlik planla açılır; sayılar seçili ana kadardır.",
      "Each simulated order opens with a 50-unit target; counts are as of the selected time.",
    ],
    planNote: [
      "Saatlik hedef 105 adet/saat varsayımıdır. Seçili vardiyadaki mevcut kayıt aralığına göre hesaplanır; gerçek üretim planı değildir.",
      "Hourly target assumes 105 units/hour, calculated over the available recording interval in the selected shift; not the actual plan.",
    ],
    traceDetail: ["Ürün izlenebilirliği", "Product traceability"],
    traceHelp: [
      "Barkod, iş emri ve işlem geçmişi",
      "Barcode, work order and operation history",
    ],
    replayProduct: ["Ürünü baştan oynat", "Replay product"],
    qualityChecks: ["Kalite kontrolleri", "Quality checks"],
    gantt: ["Ürün işlem süreleri", "Product operation timeline"],
    ganttHelp: [
      "Yeşil: sensör kenarlarından çıkarılan gerçek çevrim. Mavi: sentetik işlemler.",
      "Green: circuit inferred from recorded sensor edges. Blue: synthetic operations.",
    ],
    event: ["İşlem", "Operation"],
    state: ["Durum", "Status"],
    completed: ["Tamamlandı", "Completed"],
    pending: ["Bekliyor", "Pending"],
    current: ["Devam ediyor", "In progress"],
    stopReasons: ["Duruş nedenleri", "Downtime reasons"],
    stopReasonsHelp: [
      "Sadece oluşturulan robot ve ambalaj duruşları.",
      "Simulated robot and packing stops only.",
    ],
    stopSummary: ["Duruş özeti", "Downtime summary"],
    stopCount: ["Duruş adedi", "Stop count"],
    activeStops: ["Aktif duruş", "Active stops"],
    longestStop: ["En uzun duruş", "Longest stop"],
    gapNotStop: [
      "Gerçek EnAS kayıt boşlukları duruş olarak sayılmaz. Makine dakikaları çakışabilir; hat duruş süresi veya OEE değildir.",
      "Gaps in real EnAS records are not counted as stops. Machine-minutes may overlap; they are not line downtime or OEE.",
    ],
    stopList: ["Duruş kayıtları", "Stop records"],
    start: ["Başlangıç", "Start"],
    end: ["Bitiş", "End"],
    duration: ["Süre", "Duration"],
    reason: ["Neden", "Reason"],
    stopped: ["Duruş", "Stopped"],
    recovered: ["Giderildi", "Recovered"],
    vacuum_loss: ["Vakum kaybı", "Vacuum loss"],
    robot_delay: ["Robot hareket gecikmesi", "Robot motion delay"],
    pack_jam: ["Ambalaj sıkışması", "Packaging jam"],
    seal_temp: [
      "Kapatma sıcaklığı uygun değil",
      "Sealing temperature out of range",
    ],
    seal_pressure: [
      "Kapatma basıncı uygun değil",
      "Sealing pressure out of range",
    ],
    weight_error: ["Paket ağırlığı uygun değil", "Package weight out of range"],
    label_error: ["Barkod okunamadı", "Barcode unreadable"],
    qualitySummary: ["Kalite özeti", "Quality summary"],
    qualityHelp: [
      "Paketleme sonunda yapılan sentetik kontroller",
      "Synthetic checks at the end of packing",
    ],
    holdReasons: ["Bekletme nedenleri", "Hold reasons"],
    qualityList: ["Kalite kayıtları", "Quality records"],
    holdOnly: ["Sadece bekletilenler", "Holds only"],
    weight: ["Ağırlık", "Weight"],
    temperature: ["Sıcaklık", "Temperature"],
    sealPressure: ["Kapatma basıncı", "Sealing pressure"],
    labelRead: ["Barkod kontrolü", "Barcode check"],
    readOK: ["Okundu", "Read OK"],
    readFail: ["Okunamadı", "Unreadable"],
    qualityRate: ["Uygunluk oranı", "Acceptance rate"],
    checked: ["Kontrol edilen", "Inspected"],
    notChecked: ["Henüz kontrol edilmedi", "Not yet inspected"],
    expected: ["Hedef aralık", "Target range"],
    alarmList: ["Alarm kayıtları", "Alert records"],
    alarmHelp: [
      "Seçili ana kadar oluşan uyarılar. Gerçek ve sentetik kayıtlar ayrıdır.",
      "Alerts up to the selected time. Recorded and synthetic sources are separate.",
    ],
    investigation: ["Kontrol önerisi", "Inspection guidance"],
    agentRun: ["Ajanla incele", "Investigate with agent"],
    alarmReplay: ["Uyarının olduğu ana git", "Go to alert time"],
    noSelection: ["İncelemek için kayıt seçin.", "Select a record to inspect."],
    sourceFault: [
      "Gerçek kaynak kaydında hata veya model işareti var. Fiziksel neden doğrulanmadı.",
      "An error or model flag exists in the actual archive. Physical cause is unverified.",
    ],
    simFault: ["Oluşturulan senaryo nedeni", "Injected scenario cause"],
    notCause: [
      "Ölçüm farkı tek başına arıza nedeni değildir.",
      "A measurement difference alone is not a confirmed root cause.",
    ],
    stopAlert: ["Sentetik duruş başladı", "Simulated stop started"],
    simModel: ["Sentetik çevrim sapması", "Synthetic cycle deviation"],
    simHold: ["Kalite bekletme", "Quality hold"],
    realMarker: ["Kaynak hata kaydı", "Recorded error"],
    realModel: ["Gerçek ölçüm sapması", "Recorded measurement deviation"],
    robotCurrent: ["Robot motor akımı", "Robot motor current"],
    vacuumMin: ["En düşük vakum", "Minimum vacuum"],
    weightDeviation: ["Ağırlık farkı", "Weight deviation"],
    modelTitle: [
      "Teknik doğrulama ve model sonuçları",
      "Technical validation & model results",
    ],
    aboutText: [
      "Bu çalışma bir üretim operatörü demonstrasyonudur. Hat saati, kaynak EnAS zaman damgalarını takip eder. Ürün kimlikleri sensör yolundan türetilir; kaynakta barkod yoktur. Tüm ek operasyon, kalite ve plan kayıtları simüle edilmiştir.",
      "This is an operations demonstrator. The line clock follows source EnAS timestamps. Product identities are inferred from the sensor path; the source has no barcodes. All downstream operations, quality and plan records are simulated.",
    ],
    modelNote: [
      "Sentetik sınıflandırma kontrollü eklenen anormallikleri ölçer; gerçek fabrika doğruluğu değildir. Gerçek Random Forest test sonucu kaynak operatör etiketlerine dayanır. Model tek başına duruş veya kalite kararını doğrulamaz.",
      "Synthetic classification measures intentionally injected abnormalities; not real factory accuracy. The recorded Random Forest is validated against source operator labels. Models alone do not confirm downtime or quality decisions.",
    ],
    sourceDetails: ["Veri ve lisans", "Data & license"],
    sourceText: [
      "219.893 kayıt, 13 gün, sensör sırasından çıkarılan 2.773 çevrim. Kaynak EnAS CC BY 4.0, sentetik ölçümler ayrı CSV dosyalarında. Tek robot ve tek ambalaj kaynağı, olay tabanlı kuyruk modeli.",
      "219,893 records, 13 days, 2,773 inferred circuits. EnAS CC BY 4.0, synthetic measurements in separate CSVs. Single robot and single packing resource, event-driven queue model.",
    ],
    footer: [
      "FactoryTwin AI · gerçek EnAS arşivi + sentetik üretim senaryosu · canlı PLC bağlantısı yok",
      "FactoryTwin AI · historical EnAS archive + synthetic manufacturing scenario · no live PLC",
    ],
    noData: ["Bu ana kadar kayıt yok.", "No records up to this time."],
    unknown: ["Kayıt yok", "No record"],
    day: ["Kayıt tarihi", "Recording date"],
    time: ["Zaman", "Time"],
    real: ["Gerçek kayıt", "Recorded"],
    sim: ["Sentetik", "Synthetic"],
    synthetic: ["Sentetik", "Synthetic"],
    all: ["Tümü", "All"],
    robotTime: ["Robot taşıma süresi", "Robot transfer duration"],
    packTime: ["Ambalaj süresi", "Packing duration"],
    sealTemperature: ["Kapatma sıcaklığı", "Sealing temperature"],
    stageFeed: ["Giriş", "Infeed"],
    stageReal: ["Sensör turu", "Sensor circuit"],
    stageRobot: ["Robot", "Robot"],
    stageTransfer: ["Aktarma", "Transfer"],
    stageWait: ["Ambalaj bekleme", "Packing queue"],
    stagePack: ["Ambalaj", "Packing"],
    stageOut: ["Çıkış", "Outfeed"],
    robotStopped: ["Robot duruşta", "Robot stopped"],
    packStopped: ["Ambalaj duruşta", "Packing stopped"],
    labelNormal: ["Normal", "Normal"],
    selectBarcode: ["Barkod", "Barcode"],
    tested: ["Kontrol tamamlandı", "Inspection completed"],
  });
  Object.assign(T, FactoryTwinDocs.words);
  const $ = (id) => document.getElementById(id),
    L = () => (lang === "tr" ? 0 : 1),
    t = (k) => T[k]?.[L()] || k,
    fmt = (n, dp = 1) =>
      n == null
        ? "—"
        : Number(n).toLocaleString(lang, { maximumFractionDigits: dp }),
    pct = (n) => fmt(n * 100, 1) + "%",
    hh = (ms) => {
      let s = Math.max(0, Math.floor(ms / 1000));
      return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
        .map((x) => String(x).padStart(2, "0"))
        .join(":");
    };
  const keys = M.signals,
    features = M.feature_keys,
    featureAsset = M.feature_assets;
  let lang = "tr",
    day = "2021-02-02",
    D = DATA.days[day],
    time = D.cycles[130]
      ? (D.cycles[130].lift + D.cycles[130].across) / 2
      : D.cycles[0]?.feed || D.start,
    selected = D.cycles[130]?.id || D.cycles[0]?.id || null,
    pinned = false,
    station = "C3",
    playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    page = "overview",
    scene = null,
    activeAlarm = null,
    prevFrame = performance.now(),
    lastPaint = -1,
    lastRender = 0,
    lastUi = 0,
    tracePinned = null;
  const registry = Object.entries(DATA.days).flatMap(([day, d]) =>
    d.cycles.map((c) => ({ day, c })),
  );
  const barcodeMap = new Map(registry.map((x) => [x.c.barcode, x]));
  const pageTitles = {
    overview: ["title", "subtitle"],
    production: ["production", "hourlyHelp"],
    trace: ["trace", "traceHelp"],
    downtime: ["downtime", "stopReasonsHelp"],
    quality: ["quality", "qualityHelp"],
    alarms: ["alarms", "alarmHelp"],
    about: ["docs", "docsIntro"],
  };
  const routeIds = ["C3", "C4", "C5", "C6", "C1", "C2", "C3"];
  const extensionIds = ["IN-01", "R1", "OUT-01", "PKG-01", "OUT-02"];
  function node(tag, text, cls) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function clear(id) {
    const e = $(id);
    e.replaceChildren();
    return e;
  }
  function makeInteractive(row, action) {
    row.tabIndex = 0;
    row.onclick = action;
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        action();
      }
    });
  }
  function cell(row, text, cls) {
    row.append(node("td", text, cls));
  }
  function badge(text, cls = "") {
    return node("span", text, "badge-small " + cls);
  }
  function pair(label, value) {
    const x = node("div");
    x.append(node("small", label), node("b", value));
    return x;
  }
  function empty(root, cols = 1) {
    if (root.tagName === "TBODY") {
      const r = node("tr"),
        td = node("td", t("noData"), "no-data");
      td.colSpan = cols;
      r.append(td);
      root.append(r);
    } else root.append(node("div", t("noData"), "chart-empty"));
  }
  function latest(rows, ms) {
    let a = 0,
      b = rows.length;
    while (a < b) {
      const i = (a + b) >> 1;
      if (rows[i][0] <= ms) a = i + 1;
      else b = i;
    }
    return a ? rows[a - 1] : null;
  }
  function rawAt() {
    const r = latest(D.raw, time);
    if (!r || time - r[0] > 10000) return null;
    return {
      time: r[0],
      error: r[2],
      pv: r[3],
      state: Object.fromEntries(
        keys.map((k, i) => [k, Boolean((r[1] >>> i) & 1)]),
      ),
    };
  }
  function type(c) {
    return t(c.variant === 1 ? "typeA" : "typeB");
  }
  function phase(c) {
    if (!c) return "noCycle";
    const stop = c.stops.find((s) => s.start <= time && time < s.end);
    if (stop) return stop.asset === "R1" ? "robotStopped" : "packStopped";
    if (time < c.feed) return "before";
    if (time < c.route[0]) return "feed";
    if (time < c.route[6]) return "route";
    if (time < c.robot) return "queueRobot";
    if (time < c.grip) return "approach";
    if (time < c.lift) return "grip";
    if (time < c.across) return "carry";
    if (time < c.release) return "place";
    if (time < c.arrive) return "transfer";
    if (time < c.pack) return "queuePack";
    if (time < c.insert) return "insert";
    if (time < c.seal) return "seal";
    if (time < c.done) return "output";
    return c.hold ? "hold" : "done";
  }
  function selectedCycle() {
    return D.cycles.find((c) => c.id === selected);
  }
  function shiftAt(ms) {
    const h = Math.floor(ms / 3600000) % 24;
    return h >= 6 && h < 14 ? "A" : h >= 14 && h < 22 ? "B" : "C";
  }
  function shiftBounds(ms) {
    const h = Math.floor(ms / 3600000);
    return h >= 6 && h < 14
      ? [6 * 3600000, 14 * 3600000]
      : h >= 14 && h < 22
        ? [14 * 3600000, 22 * 3600000]
        : h < 6
          ? [0, 6 * 3600000]
          : [22 * 3600000, 24 * 3600000];
  }
  function stops() {
    return D.cycles
      .flatMap((c) => c.stops.map((s) => ({ ...s, c })))
      .filter((s) => s.start <= time)
      .sort((a, b) => b.start - a.start);
  }
  function duration(s) {
    return Math.max(0, Math.min(time, s.end) - s.start) / 1000;
  }
  function msText(s) {
    let sec = Math.round(s);
    return sec >= 60
      ? Math.floor(sec / 60) + "m " + (sec % 60) + "s"
      : sec + "s";
  }
  function currentData() {
    const entered = D.cycles.filter((c) => c.feed <= time),
      done = entered.filter((c) => c.done <= time),
      checked = entered.filter((c) => c.seal <= time);
    return {
      entered,
      done,
      checked,
      good: done.filter((c) => !c.hold),
      hold: done.filter((c) => c.hold),
      wip: entered.filter((c) => c.done > time),
      stops: stops(),
    };
  }
  function syntheticCandidate(c) {
    const baseline = M.synthetic_model.baseline;
    const distance = c.features.map(
      (x, i) =>
        Math.abs(x - baseline[i]) / Math.max(1, Math.abs(baseline[i]) * 0.05),
    );
    const qcMap = {
      weight_error: "weightDeviation",
      seal_temp: "sealTemperature",
      seal_pressure: "sealPressure",
      label_error: "labelRead",
    };
    const desired = c.quality_reasons.map((r) => qcMap[r]).filter(Boolean);
    const assets = c.stops.map((r) => r.asset);
    let allowed = features
      .map((_, i) => i)
      .filter((i) =>
        desired.length
          ? desired.includes(features[i])
          : assets.length
            ? assets.includes(featureAsset[i])
            : true,
      );
    if (!allowed.length) allowed = features.map((_, i) => i);
    const j = allowed.reduce(
      (best, i) => (distance[i] > distance[best] ? i : best),
      allowed[0],
    );
    return {
      asset: featureAsset[j],
      feature: features[j],
      observed: c.features[j],
      baseline: baseline[j],
    };
  }
  const alertCache = new Map();
  function allAlerts() {
    if (alertCache.has(day)) return alertCache.get(day);
    const real = D.alarms.map((r) => ({
      origin: "real",
      time: r[0],
      kind: r[2] ? "realMarker" : "realModel",
      index: r[1],
      marker: r[2],
      score: r[4],
      asset: r[5] >= 0 ? M.assets[r[5]] : "—",
      evidence: r[6],
    }));
    const sim = D.cycles.flatMap((c) => [
      ...c.stops.map((s) => ({
        origin: "sim",
        time: s.start,
        kind: "stopAlert",
        asset: s.asset,
        c,
        stop: s,
      })),
      ...(c.alert || c.hold
        ? [
            {
              origin: "sim",
              time: c.seal,
              kind: c.hold ? "simHold" : "simModel",
              asset: syntheticCandidate(c).asset,
              c,
              evidence: syntheticCandidate(c),
            },
          ]
        : []),
    ]);
    const result = [...real, ...sim].sort((a, b) => a.time - b.time);
    alertCache.set(day, result);
    return result;
  }
  function nearest(ms) {
    let active = D.cycles.filter((c) => c.feed <= ms && c.done + 2000 >= ms);
    return (
      active.find((c) => c.id === selected) ||
      active[0] ||
      D.cycles.find((c) => c.feed > ms) ||
      D.cycles.at(-1)
    );
  }
  function setTime(v, seek = false) {
    time = Math.max(D.start, Math.min(D.end, Number(v)));
    if (seek) {
      pinned = false;
      selected = nearest(time)?.id || null;
    }
    paint(true);
  }
  function selectDay(v) {
    day = v;
    D = DATA.days[day];
    $("day").value = day;
    selected = D.cycles[0]?.id || null;
    time = D.cycles[0]?.feed || D.start;
    pinned = false;
    tracePinned = null;
    activeAlarm = null;
    prevFrame = performance.now();
    paint(true);
  }
  function go(id, updateUrl = true) {
    if (!Object.hasOwn(pageTitles, id)) id = "overview";
    const changed = page !== id;
    page = id;
    document.body.classList.toggle("docs-mode", id === "about");
    document.querySelectorAll(".page").forEach((e) => (e.hidden = e.id !== id));
    document.querySelectorAll(".nav").forEach((e) => {
      const isActive = e.dataset.page === id;
      e.classList.toggle("active", isActive);
      if (isActive) e.setAttribute("aria-current", "page");
      else e.removeAttribute("aria-current");
    });
    $("pageTitle").textContent = t(pageTitles[id][0]);
    $("pageSubtitle").textContent = t(pageTitles[id][1]);
    document.title = "FactoryTwin AI · " + t(pageTitles[id][0]);
    if (updateUrl && changed) {
      const hash = id === "about" ? "#docs-start" : "#" + id;
      try {
        history.pushState(null, "", hash);
      } catch {
        location.hash = hash;
      }
      window.scrollTo(0, 0);
    }
    paint(true);
  }
  function routeFromHash() {
    const hash = location.hash.slice(1);
    if (hash.startsWith("docs-")) {
      if (page !== "about") go("about", false);
      requestAnimationFrame(() =>
        document.getElementById(hash)?.scrollIntoView({ block: "start" }),
      );
    } else if (Object.hasOwn(pageTitles, hash)) {
      go(hash, false);
    } else if (!hash) {
      go("overview", false);
    }
  }
  function openProduct(ref, play = false) {
    day = ref.day;
    D = DATA.days[day];
    $("day").value = day;
    selected = ref.c.id;
    tracePinned = ref.c.id;
    pinned = true;
    activeAlarm = null;
    if (play) {
      time = ref.c.feed;
      playing = true;
      prevFrame = performance.now();
      go("overview");
      scene?.focus();
    } else {
      time = Math.max(D.start, Math.min(D.end, time));
      go("trace");
    }
  }
  function findMatches(q) {
    q = q.trim().toUpperCase().replace(/\s/g, "");
    if (!q) return [];
    if (barcodeMap.has(q)) return [barcodeMap.get(q)];
    return registry
      .filter(
        (x) =>
          x.c.barcode.includes(q) ||
          x.c.id.toUpperCase().includes(q) ||
          x.c.work_order.includes(q),
      )
      .slice(0, 7);
  }
  function search(show = true) {
    const q = $("barcode").value.trim(),
      matches = findMatches(q),
      root = clear("searchResults");
    root.hidden = !q || !show;
    if (!q) return matches;
    if (!matches.length) {
      root.append(node("div", t("searchMissing"), "no-data"));
      return matches;
    }
    for (const ref of matches) {
      const b = node("button");
      b.append(
        node("strong", ref.c.barcode),
        node("span", type(ref.c) + " · " + hh(ref.c.route[0])),
      );
      b.onclick = () => {
        root.hidden = true;
        $("barcode").value = ref.c.barcode;
        openProduct(ref, true);
      };
      root.append(b);
    }
    return matches;
  }
  $("barcode").oninput = () => {
    search();
    $("barcode").setAttribute(
      "aria-expanded",
      String(!$("searchResults").hidden),
    );
  };
  $("barcode").addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $("searchResults").hidden = true;
      $("barcode").setAttribute("aria-expanded", "false");
    }
  });
  $("barcodeForm").onsubmit = (e) => {
    e.preventDefault();
    const result = findMatches($("barcode").value);
    if (result.length === 1) {
      $("searchResults").hidden = true;
      $("barcode").value = result[0].c.barcode;
      openProduct(result[0], true);
    } else search();
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) $("searchResults").hidden = true;
  });
  function renderFlow(raw, active) {
    for (const [id, items] of [
      ["realFlow", routeIds],
      ["syntheticFlow", extensionIds],
    ]) {
      const root = $(id);
      if (!root.childElementCount) {
        for (const [i, k] of items.entries()) {
          if (i) root.append(node("span", "→", "arrow"));
          const b = node("button", t(k), "flowbutton");
          b.dataset.asset = k;
          b.onclick = () => {
            station = k;
            scene?.focus(k);
            paint(true);
          };
          root.append(b);
        }
      }
      for (const b of root.querySelectorAll("button")) {
        const k = b.dataset.asset;
        b.textContent = t(k);
        b.classList.toggle("simulated", id === "syntheticFlow");
        b.classList.toggle("good", Boolean(raw?.state[k]));
        b.classList.toggle("selected", station === k);
        b.setAttribute("aria-pressed", String(station === k));
      }
    }
  }
  function extState(id, active) {
    const stop = active
      .flatMap((c) => c.stops)
      .find((s) => s.asset === id && s.start <= time && time < s.end);
    if (stop) return { state: "stopped", label: t(stop.reason), kind: "warn" };
    const c = active.find((c) => {
      const p = phase(c);
      return id === "R1"
        ? ["approach", "grip", "carry", "place"].includes(p)
        : id === "PKG-01"
          ? ["insert", "seal"].includes(p)
          : id === "OUT-01"
            ? p === "transfer"
            : id === "OUT-02"
              ? p === "output"
              : p === "feed";
    });
    return c
      ? { state: "running", label: t("active"), kind: "simulated" }
      : { state: "idle", label: t("idle"), kind: "neutral" };
  }
  function renderMachines(raw, active) {
    $("motorStatus").textContent = raw
      ? keys.filter((k) => /^C[1-6]$/.test(k) && raw.state[k]).length + " / 6"
      : t("unknown");
    const r = clear("machineRows");
    for (const [id, name, status] of [
      [
        "C3",
        t("recordedRoute"),
        raw
          ? {
              state: "running",
              label:
                keys.filter((k) => /^C[1-6]$/.test(k) && raw.state[k]).length +
                " / 6",
              kind: "good",
            }
          : { state: "unknown", label: t("unknown"), kind: "neutral" },
      ],
      ["R1", t("R1"), extState("R1", active)],
      ["OUT-01", t("OUT-01"), extState("OUT-01", active)],
      ["PKG-01", t("PKG-01"), extState("PKG-01", active)],
      ["OUT-02", t("OUT-02"), extState("OUT-02", active)],
    ]) {
      const row = node("div", null, "machine-row"),
        b = node("button", name);
      b.onclick = () => {
        station = id;
        scene?.focus(id);
      };
      const span = node("span", null, "machine-state " + status.state);
      span.append(
        node("i", null, "dot " + status.kind),
        node("span", status.label),
      );
      row.append(b, span);
      r.append(row);
    }
  }
  function renderTracking(c) {
    $("trackMode").textContent = t(pinned ? "barTrack" : "autoTrack");
    $("trackedBarcode").textContent = c?.barcode || "—";
    $("trackedOrder").textContent = c?.work_order || "—";
    $("trackedType").textContent = c ? type(c) : "—";
    $("trackedStage").textContent = t(phase(c));
    $("stageText").textContent = c
      ? t(phase(c)) + " · " + c.barcode
      : t("noCycle");
    const prog = c
      ? Math.max(0, Math.min(1, (time - c.feed) / (c.done - c.feed)))
      : 0;
    $("trackedProgress").style.width = prog * 100 + "%";
    $("trackedDuration").textContent = c
      ? fmt(Math.max(0, Math.min(time, c.done) - c.feed) / 1000, 0) +
        " s / " +
        fmt((c.done - c.feed) / 1000, 0) +
        " s"
      : "—";
    const r = clear("trackSteps");
    if (c) {
      const steps = [
        ["stageReal", c.route[0], c.route[6]],
        ["stageRobot", c.robot, c.release],
        ["stagePack", c.pack, c.seal],
        ["stageOut", c.seal, c.done],
      ];
      for (const [k, a, b] of steps) {
        const s = time >= b ? "done" : time >= a ? "active" : "";
        const e = node("div", null, "step " + s);
        e.append(
          node("i", s === "done" ? "✓" : s === "active" ? "●" : "○"),
          node("span", t(k)),
        );
        r.append(e);
      }
    }
  }
  function drawHourly(id) {
    const r = clear(id),
      start = Math.floor(D.start / 3600000),
      end = Math.floor(time / 3600000),
      hours = [];
    for (let h = start; h <= end; h++) {
      const a = Math.max(h * 3600000, D.start),
        b = Math.min((h + 1) * 3600000, time);
      const rows = D.cycles.filter((c) => c.done >= a && c.done <= b);
      hours.push({
        h,
        good: rows.filter((c) => !c.hold).length,
        hold: rows.filter((c) => c.hold).length,
        target: ((b - a) / 3600000) * M.target_rate,
      });
    }
    if (!hours.length) {
      empty(r);
      return;
    }
    const w = 560,
      h = 190,
      margin = 35,
      max = Math.max(
        1,
        ...hours.map((v) => Math.max(v.target, v.good + v.hold)),
      ),
      step = (w - margin - 12) / hours.length,
      bw = Math.min(38, step * 0.66),
      y = (v) => h - 25 - (v / max) * (h - 46);
    const ns = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    function add(tag, attrs, text) {
      const e = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
      if (text != null) e.textContent = text;
      svg.append(e);
    }
    for (let i = 0; i <= 4; i++) {
      let n = (max * i) / 4;
      add("line", {
        x1: margin,
        y1: y(n),
        x2: w - 8,
        y2: y(n),
        stroke: "#e1ebef",
      });
      add(
        "text",
        {
          x: margin - 6,
          y: y(n) + 4,
          "text-anchor": "end",
          "font-size": 9,
          fill: "#78909c",
        },
        Math.round(n),
      );
    }
    hours.forEach((d, i) => {
      const x = margin + i * step + step / 2 - bw / 2;
      add("rect", {
        x,
        y: y(d.good),
        width: bw,
        height: y(0) - y(d.good),
        fill: "#499c85",
        rx: 3,
      });
      add("rect", {
        x,
        y: y(d.good + d.hold),
        width: bw,
        height: y(d.good) - y(d.good + d.hold),
        fill: "#d57a6d",
        rx: 2,
      });
      add("line", {
        x1: x - 2,
        x2: x + bw + 2,
        y1: y(d.target),
        y2: y(d.target),
        stroke: "#b7a369",
        "stroke-dasharray": "3 2",
        "stroke-width": 2,
      });
      add(
        "text",
        {
          x: x + bw / 2,
          y: h - 9,
          "text-anchor": "middle",
          "font-size": 10,
          fill: "#738b99",
        },
        String(d.h % 24).padStart(2, "0") + ":00",
      );
    });
    r.append(svg);
    const legend = node("div", null, "chart-key");
    for (const [label, kind] of [
      ["good", "good"],
      ["held", "bad"],
      ["target", "target-key"],
    ]) {
      const e = node("span");
      e.append(
        node("i", null, kind === "target-key" ? kind : "dot " + kind),
        node("span", t(label)),
      );
      legend.append(e);
    }
    r.append(legend);
  }
  function reasonChart(id, rows, unit) {
    const r = clear(id),
      m = new Map();
    for (const x of rows) m.set(x.reason, (m.get(x.reason) || 0) + x.value);
    const list = [...m.entries()].sort((a, b) => b[1] - a[1]);
    if (!list.length) {
      empty(r);
      return;
    }
    const max = Math.max(...list.map((x) => x[1]));
    for (const [reason, value] of list) {
      const row = node("div", null, "reason-row"),
        bar = node("div", null, "reason-bar"),
        fill = node("i");
      fill.style.width = (value / max) * 100 + "%";
      bar.append(fill);
      row.append(
        node("span", t(reason)),
        bar,
        node("b", fmt(value, 1) + (unit ? " " + unit : "")),
      );
      r.append(row);
    }
  }
  function showRecent(data) {
    const r = clear("recentProducts");
    for (const c of data.done.slice(-5).reverse()) {
      const tr = node("tr");
      makeInteractive(tr, () => openProduct({ day, c }, false));
      cell(tr, c.barcode);
      cell(tr, hh(c.done));
      const td = node("td");
      td.append(badge(t(c.hold ? "held" : "good"), c.hold ? "bad" : ""));
      tr.append(td);
      r.append(tr);
    }
    if (!r.childElementCount) empty(r, 3);
    const alerts = clear("recentAlerts");
    for (const a of allAlerts()
      .filter((a) => a.time <= time)
      .slice(-3)
      .reverse()) {
      const row = node("div", null, "alert-mini");
      row.append(node("i", null, "dot warn"));
      const d = node("div");
      d.append(
        node("b", t(a.kind) + " · " + t(a.asset)),
        node("small", hh(a.time) + " · " + t(a.origin)),
      );
      row.append(d);
      makeInteractive(row, () => {
        activeAlarm = a;
        go("alarms");
      });
      alerts.append(row);
    }
    if (!alerts.childElementCount) empty(alerts);
  }
  function renderProduction(data) {
    drawHourly("productionChart");
    const [a, b] = shiftBounds(time),
      lo = Math.max(a, D.start),
      hi = Math.min(b, time),
      shiftRows = data.done.filter((c) => c.done >= lo && c.done <= hi),
      good = shiftRows.filter((c) => !c.hold),
      target = Math.max(0, Math.floor(((hi - lo) / 3600000) * M.target_rate));
    $("shiftLabel").textContent = t("shift") + " " + shiftAt(time);
    const r = clear("shiftMetrics");
    for (const [k, v] of [
      ["target", target],
      ["outputQty", shiftRows.length],
      ["goodQty", good.length],
      ["holdQty", shiftRows.length - good.length],
    ])
      r.append(pair(t(k), fmt(v, 0)));
    const groups = new Map();
    for (const c of data.entered) {
      const q = groups.get(c.work_order) || { c, started: 0, good: 0, hold: 0 };
      q.started++;
      if (c.done <= time) {
        if (c.hold) q.hold++;
        else q.good++;
      }
      groups.set(c.work_order, q);
    }
    const body = clear("orderRows");
    for (const { c, started, good, hold } of [...groups.values()].reverse()) {
      const row = node("tr");
      cell(row, c.work_order);
      cell(row, type(c));
      cell(row, c.shift);
      cell(row, c.order_target);
      cell(row, started);
      cell(row, good);
      cell(row, hold);
      const td = node("td"),
        p = node("div", null, "order-progress"),
        bar = node("div", null, "progress"),
        f = node("i");
      f.style.width =
        Math.min(100, ((good + hold) / c.order_target) * 100) + "%";
      bar.append(f);
      p.append(
        bar,
        node("small", fmt(((good + hold) / c.order_target) * 100, 0) + "%"),
      );
      td.append(p);
      row.append(td);
      body.append(row);
    }
    if (!body.childElementCount) empty(body, 8);
  }
  function renderDowntime(data) {
    const s = data.stops;
    reasonChart(
      "stopChart",
      s.map((x) => ({ reason: x.reason, value: duration(x) / 60 })),
      "min",
    );
    const r = clear("stopMetrics");
    for (const [k, v] of [
      ["stopCount", s.length],
      ["activeStops", s.filter((x) => x.end > time).length],
      ["stoppedTime", msText(s.reduce((a, x) => a + duration(x), 0))],
      ["longestStop", msText(Math.max(0, ...s.map(duration)))],
    ])
      r.append(pair(t(k), v));
    const body = clear("stopRows");
    for (const x of s) {
      const row = node("tr");
      makeInteractive(row, () => {
        playing = false;
        selected = x.c.id;
        pinned = true;
        station = x.asset;
        time = x.start;
        go("overview");
        scene?.focus(x.asset);
      });
      cell(row, t(x.asset));
      cell(row, t(x.reason));
      cell(row, hh(x.start));
      cell(row, x.end <= time ? hh(x.end) : "—");
      cell(row, msText(duration(x)));
      cell(row, x.barcode);
      const td = node("td");
      td.append(
        badge(
          t(x.end > time ? "stopped" : "recovered"),
          x.end > time ? "warn" : "",
        ),
      );
      row.append(td);
      body.append(row);
    }
    if (!body.childElementCount) empty(body, 7);
  }
  function checks(c) {
    const lim = M.quality_limits;
    return [
      [
        "weight",
        fmt(c.weight, 2) + " g",
        fmt(c.weight_target - lim.weight_tolerance_g, 0) +
          "–" +
          fmt(c.weight_target + lim.weight_tolerance_g, 0) +
          " g",
        !c.quality_reasons.includes("weight_error"),
      ],
      [
        "temperature",
        fmt(c.temperature, 1) + " °C",
        lim.temperature.join("–") + " °C",
        !c.quality_reasons.includes("seal_temp"),
      ],
      [
        "sealPressure",
        fmt(c.seal_pressure, 2) + " bar",
        lim.seal_pressure.join("–") + " bar",
        !c.quality_reasons.includes("seal_pressure"),
      ],
      [
        "labelRead",
        t(c.label_ok ? "readOK" : "readFail"),
        t("readOK"),
        c.label_ok,
      ],
    ];
  }
  function renderChecks(id, c) {
    const r = clear(id);
    if (!c || time < c.seal) {
      r.append(node("div", t("notChecked"), "notice"));
      return;
    }
    const h = node("div", null, "quality-data");
    for (const [key, value, limit, ok] of checks(c)) {
      const row = node("div", null, "quality-item"),
        lab = node("div", t(key));
      lab.append(node("small", t("expected") + ": " + limit));
      row.append(
        lab,
        node("b", value),
        badge(t(ok ? "good" : "held"), ok ? "" : "bad"),
      );
      h.append(row);
    }
    r.append(h);
  }
  function renderQuality(data) {
    const q = data.checked,
      good = q.filter((c) => !c.hold),
      holds = q.filter((c) => c.hold),
      rate = q.length ? good.length / q.length : 0;
    const root = clear("qualitySummary"),
      box = node("div", null, "summary-donut"),
      ring = node("div", null, "ring"),
      center = node("div");
    ring.style.setProperty("--pct", rate * 100 + "%");
    center.append(node("b", pct(rate)), node("small", t("qualityRate")));
    ring.append(center);
    const pairs = node("div", null, "metric-pairs");
    pairs.append(
      pair(t("checked"), q.length),
      pair(t("goodQty"), good.length),
      pair(t("holdQty"), holds.length),
    );
    box.append(ring, pairs);
    root.append(box);
    reasonChart(
      "qualityChart",
      holds.flatMap((c) =>
        c.quality_reasons.map((reason) => ({ reason, value: 1 })),
      ),
      "",
    );
    const body = clear("qualityRows"),
      cs = ($("qualityFilter").value === "hold" ? holds : q).slice().reverse();
    for (const c of cs.slice(0, 150)) {
      const row = node("tr");
      makeInteractive(row, () => openProduct({ day, c }, false));
      cell(row, c.barcode);
      cell(row, hh(c.seal));
      cell(row, type(c));
      cell(row, fmt(c.weight, 2) + " g");
      cell(row, fmt(c.temperature, 1) + " °C");
      cell(row, t(c.label_ok ? "readOK" : "readFail"));
      const td = node("td");
      td.append(badge(t(c.hold ? "held" : "good"), c.hold ? "bad" : ""));
      if (c.hold) {
        const note = node(
          "small",
          c.quality_reasons.map(t).join(", "),
          "subtle-note",
        );
        note.style.display = "block";
        td.append(note);
      }
      row.append(td);
      body.append(row);
    }
    if (!body.childElementCount) empty(body, 7);
  }
  function traceProduct() {
    return D.cycles.find((c) => c.id === tracePinned) || selectedCycle();
  }
  function renderTrace() {
    const c = traceProduct(),
      root = clear("traceInfo"),
      events = clear("traceEventRows"),
      g = clear("ganttBody");
    if (!c) {
      empty(root);
      empty(events, 5);
      empty(g);
      return;
    }
    const head = node("div", null, "trace-info-header"),
      left = node("div");
    left.append(
      node("small", t("barcode")),
      node("h2", c.barcode),
      node("span", t("synthetic"), "source-tag"),
    );
    head.append(
      left,
      badge(
        time < c.seal ? t("notChecked") : t(c.hold ? "held" : "good"),
        time < c.seal ? "neutral" : c.hold ? "bad" : "",
      ),
    );
    root.append(head);
    const metrics = node("div", null, "metric-pairs");
    metrics.append(
      pair(t("order"), c.work_order),
      pair(t("productType"), type(c)),
      pair(t("shift"), c.shift),
      pair(
        t("duration"),
        fmt(Math.max(0, Math.min(time, c.done) - c.feed) / 1000, 1) + " s",
      ),
    );
    root.append(metrics);
    $("cycleTime").textContent = hh(c.feed) + " → " + hh(c.done);
    const span = c.done - c.feed,
      pos = Math.max(0, Math.min(100, ((time - c.feed) / span) * 100));
    const list = [
      ["stageFeed", c.feed, c.route[0], true],
      ["stageReal", c.route[0], c.route[6], false],
      ["stageRobot", c.robot, c.release, true],
      ["stageTransfer", c.release, c.arrive, true],
      ["stageWait", c.arrive, c.pack, true],
      ["stagePack", c.pack, c.seal, true],
      ["stageOut", c.seal, c.done, true],
    ];
    for (const [label, a, b, sim] of list) {
      const row = node("div", null, "ganttrow"),
        track = node("div", null, "gantttrack"),
        bar = node(
          "div",
          null,
          "ganttbar" +
            (sim ? " sim" : "") +
            (label === "stageOut" && c.hold ? " hold" : ""),
        );
      bar.style.left = ((a - c.feed) / span) * 100 + "%";
      bar.style.width = Math.max(0.3, ((b - a) / span) * 100) + "%";
      bar.title = hh(a) + " → " + hh(b);
      const cursor = node("div", null, "ganttline");
      cursor.style.left = pos + "%";
      track.append(bar, cursor);
      row.append(node("span", t(label)), track);
      g.append(row);
    }
    const path = [
      ["IN-01", c.feed, "stageFeed", "sim"],
      ...c.route.map((v, i) => [routeIds[i], v, "sensor", "real"]),
      ["R1", c.robot, "stageRobot", "sim"],
      ["R1", c.release, "place", "sim"],
      ["OUT-01", c.arrive, "stageTransfer", "sim"],
      ["PKG-01", c.pack, "stagePack", "sim"],
      ["PKG-01", c.seal, "tested", "sim"],
      ["OUT-02", c.done, "stageOut", "sim"],
    ];
    for (const [asset, at, event, origin] of path) {
      const row = node("tr");
      cell(row, hh(at));
      cell(row, t(asset));
      cell(row, t(event));
      cell(row, t(origin));
      const td = node("td");
      td.append(
        badge(
          t(at <= time ? "completed" : "pending"),
          at <= time ? "" : "neutral",
        ),
      );
      row.append(td);
      events.append(row);
    }
    renderChecks("traceQuality", c);
  }
  function renderAlarmDetail() {
    const a = activeAlarm,
      root = clear("alarmDetail");
    if (!a) {
      root.textContent = t("noSelection");
      return;
    }
    $("agentResult").hidden = true;
    root.append(
      node("b", hh(a.time) + " · " + t(a.asset)),
      node("p", t(a.kind)),
    );
    if (a.origin === "real") {
      root.append(node("p", t("sourceFault")));
      if (a.evidence) {
        root.append(
          node(
            "p",
            t("candidate") +
              ": " +
              prettyFeature(a.evidence[1]) +
              " · " +
              fmt(a.evidence[2], 3) +
              " / " +
              fmt(a.evidence[3], 3),
          ),
          node("p", t("notCause")),
        );
      }
    } else if (a.stop) {
      root.append(
        node("p", t("simFault") + ": " + t(a.stop.reason)),
        node("p", t("duration") + ": " + msText(duration(a.stop))),
      );
    } else {
      root.append(
        node(
          "p",
          t("simFault") +
            ": " +
            t(a.c.fault === "normal" ? "labelNormal" : a.c.fault),
        ),
        node(
          "p",
          t("candidate") +
            ": " +
            t(a.evidence.feature) +
            " · " +
            fmt(a.evidence.observed, 2) +
            " / " +
            fmt(a.evidence.baseline, 2),
        ),
        node("p", t("notCause")),
      );
      if (a.c.hold)
        root.append(node("p", a.c.quality_reasons.map(t).join(", ")));
    }
  }
  function prettyFeature(f) {
    const s = f.split("_")[0];
    return (
      (s.startsWith("LS")
        ? t("sensor")
        : s.startsWith("VA")
          ? t("vacuum")
          : s.startsWith("C")
            ? t("motor")
            : s) +
      " (" +
      s +
      ")"
    );
  }
  function renderAlarms() {
    const body = clear("alarmRows"),
      list = allAlerts()
        .filter(
          (a) =>
            a.time <= time &&
            ($("filter").value === "all" || a.origin === $("filter").value),
        )
        .reverse();
    if (
      !activeAlarm ||
      !list.some(
        (a) =>
          a.time === activeAlarm.time &&
          a.origin === activeAlarm.origin &&
          a.kind === activeAlarm.kind,
      )
    ) {
      activeAlarm = list[0] || null;
      renderAlarmDetail();
    }
    for (const a of list.slice(0, 150)) {
      const row = node("tr");
      makeInteractive(row, () => {
        activeAlarm = a;
        renderAlarmDetail();
      });
      cell(row, hh(a.time));
      cell(row, t(a.origin));
      cell(row, t(a.asset));
      cell(row, t(a.kind) + (a.stop ? " · " + t(a.stop.reason) : ""));
      cell(row, a.c?.barcode || "—");
      body.append(row);
    }
    if (!body.childElementCount) empty(body, 5);
  }
  function paint(force = false) {
    let c = selectedCycle(),
      raw = rawAt(),
      data = currentData(),
      active = D.cycles.filter((c) => c.feed <= time && time <= c.done + 2500);
    if (playing && (!c || time > c.done + 1000)) {
      pinned = false;
      let next =
        active.find((c) => c.done > time) ||
        D.cycles.find((c) => c.feed > time);
      if (next) selected = next.id;
    }
    c = selectedCycle();
    $("clock").textContent = day + " " + hh(time);
    $("runDot").classList.toggle("run", playing);
    $("runText").textContent = t(playing ? "running" : "paused");
    $("recordFreshness").textContent = raw
      ? t("recent") + " " + fmt((time - raw.time) / 1000, 2) + " s"
      : t("unknown");
    $("recordFreshness").classList.toggle("gap", !raw);
    $("shiftNow").textContent = shiftAt(time);
    $("play").textContent = t(playing ? "pause" : "play");
    $("timeSlider").min = D.start;
    $("timeSlider").max = D.end;
    $("timeSlider").value = time;
    $("startLabel").textContent = hh(D.start);
    $("endLabel").textContent = hh(D.end);
    $("kpiOutput").textContent = fmt(data.done.length, 0);
    $("kpiGood").textContent = fmt(data.good.length, 0);
    $("kpiYield").textContent = data.done.length
      ? t("qualityRate") + " " + pct(data.good.length / data.done.length)
      : "—";
    $("kpiHold").textContent = fmt(data.hold.length, 0);
    $("kpiWip").textContent = fmt(data.wip.length, 0);
    $("kpiStops").textContent =
      fmt(
        data.stops.reduce((a, s) => a + duration(s) / 60, 0),
        1,
      ) + " min";
    $("stopBadge").textContent =
      data.stops.filter((s) => s.end > time).length || "";
    const currentAlerts = allAlerts().filter(
      (a) => a.time <= time && time - a.time <= 10000,
    );
    $("alarmBadge").textContent = currentAlerts.length || "";
    if (page === "about" && !force) return;
    if (page === "overview")
      scene?.update(
        raw,
        active,
        time,
        selected,
        currentAlerts.find((a) => a.origin === "real")?.asset || null,
        station,
      );
    const interacting = document.activeElement?.closest(
      "tr[tabindex], .alert-mini[tabindex], .machine-row button",
    );
    if (force || (!interacting && performance.now() - lastUi >= 700)) {
      lastPaint = time;
      lastUi = performance.now();
      switch (page) {
        case "overview":
          renderTracking(c);
          renderMachines(raw, active);
          renderFlow(raw, active);
          drawHourly("overviewChart");
          showRecent(data);
          break;
        case "production":
          renderProduction(data);
          break;
        case "trace":
          renderTrace();
          break;
        case "downtime":
          renderDowntime(data);
          break;
        case "quality":
          renderQuality(data);
          break;
        case "alarms":
          renderAlarms();
          break;
        case "about":
          if (force) FactoryTwinDocs.render({ data: DATA, lang, fmt, pct, go });
          break;
      }
    }
  }
  $("agent").onclick = async () => {
    const a = activeAlarm;
    if (!a) return;
    const box = $("agentResult");
    box.hidden = false;
    const check =
      a.origin === "sim"
        ? a.asset === "R1"
          ? lang === "tr"
            ? "Robot taşıma süresini, motor akımını ve vakum tutuşunu kontrol edin."
            : "Check robot cycle time, motor current and vacuum."
          : lang === "tr"
            ? "Kutu beslemesini, ağırlık, kapatma ve barkod kontrolünü inceleyin."
            : "Check carton feed, weight, sealing and barcode inspection."
        : lang === "tr"
          ? "İlgili motor ve konum sensörü kaydını karşılaştırın."
          : "Compare the relevant motor and position sensor record.";
    box.textContent = check + " " + t("notCause");
    if (a.stop) return;
    if (location.protocol.startsWith("http"))
      try {
        const res = await fetch(
          a.origin === "real" ? "/api/investigate" : "/api/hybrid/investigate",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              a.origin === "real"
                ? { day, index: a.index }
                : { day, product: a.c.id, language: lang },
            ),
          },
        );
        if (!res.ok) throw Error();
        let r = await res.json();
        if (activeAlarm === a) {
          box.textContent =
            (r.recommendation ||
              check +
                " " +
                prettyFeature(r.feature || "") +
                " " +
                fmt(r.value, 3) +
                " / " +
                fmt(r.baseline, 3)) +
            " " +
            t("notCause");
        }
      } catch {
        if (activeAlarm === a) box.textContent += " " + t("agentError");
      }
  };
  $("alarmReplay").onclick = () => {
    if (!activeAlarm) return;
    playing = false;
    time = activeAlarm.time;
    if (activeAlarm.c) {
      selected = activeAlarm.c.id;
      pinned = true;
    } else selected = nearest(time)?.id;
    station = activeAlarm.asset;
    go("overview");
    scene?.focus(station);
  };
  $("language").onchange = () => {
    lang = $("language").value;
    document.documentElement.lang = lang;
    document
      .querySelectorAll("[data-t]")
      .forEach((e) => (e.textContent = t(e.dataset.t)));
    $("searchHint").textContent =
      t("searchExample") + ": " + (D.cycles[0]?.barcode || "FT202102020001");
    scene?.language(lang);
    go(page);
    renderAlarmDetail();
  };
  $("day").replaceChildren(
    ...Object.keys(DATA.days).map((d) => {
      let e = node("option", d);
      e.value = d;
      return e;
    }),
  );
  $("day").value = day;
  $("day").onchange = (e) => {
    selectDay(e.target.value);
    $("searchHint").textContent =
      t("searchExample") + ": " + (D.cycles[0]?.barcode || "—");
  };
  $("play").onclick = () => {
    playing = !playing;
    prevFrame = performance.now();
    paint(true);
  };
  $("speed").onchange = () => (prevFrame = performance.now());
  $("back").onclick = () => {
    playing = false;
    setTime(time - 10000, true);
  };
  $("forward").onclick = () => {
    playing = false;
    setTime(time + 10000, true);
  };
  $("timeSlider").oninput = (e) => {
    playing = false;
    setTime(e.target.value, true);
  };
  $("normalFlow").onclick = () => {
    pinned = false;
    tracePinned = null;
    selected = nearest(time)?.id || null;
    playing = true;
    prevFrame = performance.now();
    go("overview");
    scene?.focus();
  };
  $("overviewCamera").onclick = () => scene?.focus();
  $("robotCamera").onclick = () => scene?.focus("R1");
  $("packCamera").onclick = () => scene?.focus("PKG-01");
  $("openTrace").onclick = () => {
    tracePinned = selected;
    go("trace");
  };
  $("replayProduct").onclick = () => {
    const c = traceProduct();
    if (c) openProduct({ day, c }, true);
  };
  $("openAlerts").onclick = () => go("alarms");
  $("openProduction").onclick = () => go("production");
  $("filter").onchange = () => {
    activeAlarm = null;
    renderAlarms();
  };
  $("qualityFilter").onchange = () => {
    renderQuality(currentData());
  };
  window.addEventListener("hashchange", routeFromHash);
  document
    .querySelectorAll(".nav")
    .forEach((b) => (b.onclick = () => go(b.dataset.page)));
  try {
    scene = HybridScene.mountHybrid($("scene"), (id) => {
      station = id;
      paint(true);
    });
  } catch (e) {
    $("fallback").hidden = false;
    console.warn("3D unavailable", e);
  }
  document
    .querySelectorAll("[data-t]")
    .forEach((e) => (e.textContent = t(e.dataset.t)));
  $("searchHint").textContent =
    t("searchExample") + ": " + (D.cycles[0]?.barcode || "FT202102020001");
  go("overview", false);
  if (location.hash) routeFromHash();
  function tick(now) {
    requestAnimationFrame(tick);
    if (!playing) return;
    time = Math.min(D.end, time + (now - prevFrame) * Number($("speed").value));
    prevFrame = now;
    if (time >= D.end) playing = false;
    if (now - lastRender > 80) {
      paint();
      lastRender = now;
    }
  }
  requestAnimationFrame(tick);
})();
