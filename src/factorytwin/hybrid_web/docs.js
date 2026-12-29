/** Bilingual documentation module. All counts and metrics come from the generated data artifact. */
const FactoryTwinDocs = (() => {
  const words = {
    skip: ["Ana içeriğe geç", "Skip to main content"],
    source: ["Açık araştırma verisi", "Open research data"],
    modelNote: [
      "Sentetik sınıflandırma kontrollü eklenen anormallikleri ölçer; gerçek fabrika doğruluğu değildir. Gerçek model kaynak operatör hata etiketlerine dayanır. Model tek başına duruş veya kalite kararı vermez.",
      "Synthetic classification measures intentionally injected anomalies; not actual factory accuracy. The recorded model uses source operator error labels. Models alone do not determine downtime or quality.",
    ],
    standaloneFooter: [
      "FactoryTwin AI · Proje dokümantasyonu",
      "FactoryTwin AI · Project documentation",
    ],
    docs: ["Dokümantasyon", "Documentation"],
    docsTab: ["Docs", "Docs"],
    replayDemo: ["Arşiv + sentetik senaryo", "Archive + synthetic scenario"],
    docsHero: [
      "FactoryTwin AI sistem dokümantasyonu",
      "FactoryTwin AI system documentation",
    ],
    docsIntro: [
      "FactoryTwin AI, gerçek üretim hattı sensörlerini zaman uyumlu sentetik operasyonlarla birleştirir. Ürün takibi, duruş, kalite ve anomali incelemesini tek bir üretim ekranında sunar.",
      "FactoryTwin AI combines recorded manufacturing signals with time-aligned synthetic operations, bringing traceability, downtime, quality and anomaly review into one operator workspace.",
    ],
    docsBack: ["Üretim ekranına dön", "Go to operations"],
    docStart: ["Başlangıç", "Getting started"],
    localQwen: ["İsteğe bağlı yerel Qwen modeli", "Optional local Qwen model"],
    qwenSetup: [
      "Yerel dil modeli ile kanıt seçimi için ek kurulum gerekir. API anahtarı kullanılmaz.",
      "The optional local language model requires an additional setup. No API key is needed.",
    ],
    openSource: ["EnAS veri kaynağı ↗", "EnAS dataset ↗"],
    docData: ["Veri kaynakları", "Data sources"],
    docDataTitle: [
      "Gerçek veri ve sentetik veri birbirinden ayrı",
      "Recorded and synthetic data stay separate",
    ],
    docDataLead: [
      "Kaynak sensör kayıtları değişmeden korunur. Eksik fabrika süreçleri senaryo ile tamamlanır; gerçek ölçüm olarak sunulmaz.",
      "Recorded signals remain unchanged. Missing manufacturing operations are simulated, never presented as actual measurements.",
    ],
    docProvenance: [
      "Her kaydın kaynağı belli",
      "Every record has a provenance",
    ],
    docProvenanceText: [
      "Yeşil, gerçek sensör kayıtlarını; mavi, oluşturulan operasyonları temsil eder. Barkod kaynakta bulunmadığı için sanal ürün kimliği kullanılır. 3D konumlar sensör geçişlerinden çıkarılır.",
      "Green represents recorded signals; blue represents simulated operations. Virtual barcodes are assigned because the source has no product IDs. 3D positions are inferred from sensor transitions.",
    ],
    docExamples: ["İki örnek kayıt", "Two example records"],
    docSynthetic: ["Sentetik üretim", "Synthetic operations"],
    docSyntheticTitle: [
      "Sensör dönüşünden ambalaj çıkışına",
      "From sensor return to packaged output",
    ],
    docSyntheticLead: [
      "Gerçek C3 dönüş zamanı senaryoyu başlatır. Tek robot ve tek ambalaj makinesi kaynak olarak zamanlanır; aynı anda iki ürünü işleyemezler.",
      "The observed C3 return starts the scenario. One robot and one packing machine are scheduled as limited resources; they cannot process two products simultaneously.",
    ],
    docFile: ["Dosya / kayıt grubu", "File / record group"],
    docRows: ["Kayıt sayısı", "Records"],
    docPurpose: ["Ne içeriyor?", "What is included?"],
    docSourceNote: [
      "Sentetik CSV dosyaları kaynak veriden ayrı üretilir. Senaryo sabit rastgele tohum (42) ile yeniden oluşturulabilir.",
      "Synthetic CSVs are generated separately from the source. The scenario is reproducible with fixed random seed 42.",
    ],
    docModels: ["Yapay zeka modelleri", "AI models"],
    docModelsTitle: [
      "Hangi model neyi inceliyor?",
      "Which model reviews what?",
    ],
    docModelsLead: [
      "İki bağımsız model aynı ekranda çalışır: gerçek sensör anomalileri ve sentetik operasyon sapmaları. Kalite kabulü ise model değil, tanımlanan kontrol limitleriyle belirlenir.",
      "Two independent models operate in the same application: recorded sensor anomalies and synthetic operation deviations. Quality acceptance follows defined inspection limits, not model predictions.",
    ],
    docModelCaution: [
      "Sonuçları nasıl okumalı?",
      "How should results be interpreted?",
    ],
    docValidation: [
      "Zaman sırasına göre doğrulama",
      "Chronological validation",
    ],
    docComparison: [
      "Karşılaştırma modelleri ve performans",
      "Comparison models and performance",
    ],
    docRole: ["Kullanım", "Role"],
    model: ["Model", "Model"],
    docAgent: ["İnceleme ajanı", "Investigation agent"],
    docAgentTitle: [
      "Alarmdan kanıta, kanıttan öneriye",
      "From alert to evidence to a recommendation",
    ],
    docAgentLead: [
      "LangGraph akışı seçilen alarmı inceler, ölçüm kanıtını doğrular ve operatöre kontrol önerisi verir. İsteğe bağlı yerel Qwen modeli, izin verilen kanıt adaylarından birini seçer.",
      "A LangGraph workflow examines the selected alert, verifies measured evidence and suggests checks for the operator. The optional local Qwen model chooses only among allowed evidence candidates.",
    ],
    docOffline: ["HTML önizleme", "Offline HTML preview"],
    docOfflineText: [
      "Kayıtlar ve önceden hesaplanan model sonuçları tarayıcıda yereldir. Ajan önerileri kural tabanlı önizlemedir; sunucu ajanı çalışmaz.",
      "Records and precomputed scores stay in the browser. Agent suggestions are rule-based previews; the server graph does not run in offline HTML.",
    ],
    docLocal: ["Yerel Python sunucusu", "Local Python server"],
    docLocalText: [
      "Yerel sunucuda LangGraph gerçek kanıtı doğrular; Qwen isteğe bağlıdır. Ajan PLC'ye komut göndermez ve arızanın fiziksel nedenini doğrulanmış gibi sunmaz.",
      "The local server verifies evidence with LangGraph; Qwen is optional. The agent issues no PLC commands and does not claim verified physical root causes.",
    ],
    docInstall: ["Kurulum ve kullanım", "Setup & usage"],
    docInstallTitle: [
      "Projeyi kendi bilgisayarında çalıştır",
      "Run the project on your computer",
    ],
    docInstallLead: [
      "Python 3.11–3.13 (önerilen 3.12) ile yeni kurulum için depoyu klonla. ZIP arşivini zaten açtıysan pyproject.toml dosyasının bulunduğu klasörde terminal aç ve python3 -m venv .venv adımından başla.",
      "Clone the repository for a fresh setup with Python 3.11–3.13 (3.12 recommended). If you already extracted the ZIP, open a terminal in the folder containing pyproject.toml and start at python3 -m venv .venv.",
    ],
    copy: ["Kopyala", "Copy"],
    copied: ["Kopyalandı", "Copied"],
    docLocalUrl: [
      "Sunucu çalışınca tarayıcıda aç:",
      "Open in a browser after the server starts:",
    ],
    docRebuild: ["Veri ve arayüzü yeniden oluştur", "Rebuild data and UI"],
    docGithub: [
      "GitHub Pages için docs/index.html yeterlidir; çevrimdışı 3D ve model sonuçları çalışır. Yerel ajan API'si Pages üzerinde çalışmaz. README ve docs/README_TR.md bütün adımları içerir.",
      "For GitHub Pages, docs/index.html provides the offline 3D replay and precomputed results. The local agent API does not run on Pages. README and docs/README_TR.md include all steps.",
    ],
    docContents: ["Bu sayfada", "On this page"],
  };
  const local = {
    real: ["Gerçek EnAS", "Recorded EnAS"],
    syn: ["Sentetik genişletme", "Synthetic extension"],
    actualRows: ["Orijinal sensör kaydı", "Original sensor observations"],
    synRows: ["Sentetik makine ölçümü", "Synthetic machine measurements"],
    cycles: ["Sensör turu / sanal ürün", "Sensor circuits / virtual products"],
    date: ["Kayıt dönemi", "Recording period"],
    days: ["Kayıt günü", "Recording days"],
    signals: ["Dijital sinyal", "Digital signals"],
    events: ["Hata kaydı türü", "Error marker types"],
    source: [
      "Aalto Factory of the Future · CC BY 4.0",
      "Aalto Factory of the Future · CC BY 4.0",
    ],
    sourceInfo: [
      "Konveyör komutları, konum sensörleri, vakum ve tutucu sinyalleri. ME/HE/UE operatör hata etiketleri.",
      "Conveyor commands, position sensors, vacuum and gripper signals. ME/HE/UE operator error labels.",
    ],
    simInfo: [
      "Robot hareketleri, ambalaj süreleri, motor akımı, vakum, sıcaklık, basınç, ağırlık ve barkod kontrolleri.",
      "Robot movements, packing durations, motor current, vacuum, temperature, pressure, weight and barcode checks.",
    ],
    workOrders: ["Sentetik iş emri", "Synthetic work orders"],
    stops: ["Sentetik duruş", "Synthetic stops"],
    holds: ["Kalite bekletme", "Quality holds"],
    quality: ["Sentetik kalite kaydı", "Synthetic quality records"],
    rawSample: ["EnAS sensör örneği", "EnAS sensor example"],
    simSample: ["Sentetik ambalaj örneği", "Synthetic packing example"],
    time: ["Zaman", "Timestamp"],
    motor: ["C3 motor komutu", "C3 motor command"],
    sensor: ["LS3 konum sensörü", "LS3 position sensor"],
    vacuum: ["VA1 vakum sinyali", "VA1 vacuum signal"],
    variant: ["Üretim tipi (PV)", "Production variant (PV)"],
    barcode: ["Barkod", "Barcode"],
    weight: ["Ölçülen / hedef ağırlık", "Measured / target weight"],
    temp: ["Kapatma sıcaklığı", "Sealing temperature"],
    result: ["Kalite sonucu", "Quality result"],
    labelCheck: ["Barkod kontrolü", "Barcode check"],
    readOK: ["Okundu", "Read"],
    readFail: ["Okunamadı", "Unreadable"],
    codeOn: ["Aktif", "Active"],
    codeOff: ["Pasif", "Inactive"],
    hold: ["Bekletme", "Hold"],
    pass: ["Uygun", "Pass"],
    step1: ["Giriş / dönüş", "Entry / return"],
    step1Text: [
      "LS3 → LS4 → LS5 → LS6 → LS1 → LS2 → LS3 tam turu, gerçek zaman damgasıyla yakalanır.",
      "Complete LS3 → LS4 → LS5 → LS6 → LS1 → LS2 → LS3 circuits are detected using actual timestamps.",
    ],
    step2: ["Zamanlama", "Scheduling"],
    step2Text: [
      "Robot ve ambalaj için sıra ve kapasite belirlenir. Bir makine bir ürünü bitirir, sonra diğerine geçer.",
      "Robot and packing capacity and queues are simulated. Each machine finishes one product before the next.",
    ],
    step3: ["Ölçüm ve duruş", "Measurements & stops"],
    step3Text: [
      "Yaklaşık 1 saniyelik ölçümler, kontrollü gecikme ve sıkışma senaryoları oluşturulur.",
      "Roughly one-second measurements and controlled delay and jam scenarios are generated.",
    ],
    step4: ["Kalite ve çıkış", "Quality & dispatch"],
    step4Text: [
      "Ağırlık, sıcaklık, basınç ve barkod limitleri uygulanır. Uygunsuz kutu bekletilir.",
      "Weight, temperature, pressure and barcode checks are applied. Nonconforming cartons are held.",
    ],
    rawRows: [
      "Orijinal EnAS zaman damgası ve sensör kayıtları.",
      "Original EnAS timestamps and sensor observations.",
    ],
    eventRows: [
      "Barkod, iş emri, vardiya ve zamanlı işlem kaydı.",
      "Barcode, work order, shift and timestamped operation.",
    ],
    telemetryRows: [
      "Makine akımı, vakum, sıcaklık ve basınç.",
      "Machine current, vacuum, temperature and pressure.",
    ],
    qualityRows: [
      "Ölçüm, limit ve uygunluk sonucu.",
      "Measurements, limits and inspection outcome.",
    ],
    stopRows: [
      "Başlangıç, bitiş, sebep, makine ve ürün.",
      "Start, end, reason, machine and product.",
    ],
    realRF: ["Gerçek veri · Random Forest", "Recorded data · Random Forest"],
    synthRF: [
      "Sentetik veri · Random Forest",
      "Synthetic data · Random Forest",
    ],
    realModel: [
      "10 saniyelik sensör pencerelerindeki değişimleri operatör hata etiketiyle karşılaştırır.",
      "Classifies changes in 10-second sensor windows against recorded operator error labels.",
    ],
    synthModel: [
      "Çevrim süresi, motor akımı, vakum, ambalaj ölçümleri ve barkod kontrolünden oluşturulan sapmaları tanır.",
      "Detects injected deviations from cycle time, current, vacuum, packing measurements and barcode checks.",
    ],
    operator: ["Operatör ekranında kullanılır", "Used in operations"],
    precision: ["Doğru uyarı oranı", "Alert precision"],
    recall: ["Hata yakalama", "Recall"],
    f1: ["F1 dengesi", "F1 balance"],
    realValidation: [
      "Testte 80 etiketli hata penceresinin 75'i yakalandı; 65 yanlış uyarı oluştu.",
      "75 of 80 labelled error windows were detected; 65 false alerts occurred.",
    ],
    syntheticValidation: [
      "Kontrollü senaryoda 84 eklenen sapmanın 84'ü yakalandı. Bu sonuç gerçek fabrika performansı değildir.",
      "84 of 84 injected deviations detected in the controlled scenario. This is not actual factory performance.",
    ],
    train: ["Eğitim", "Training"],
    cal: ["Eşik belirleme", "Calibration"],
    test: ["Sonraki test", "Later test"],
    realSplit: [
      "Gerçek model · 10 saniyelik pencereler",
      "Recorded model · 10-second windows",
    ],
    simSplit: [
      "Sentetik model · tamamlanmış çevrimler",
      "Synthetic model · completed cycles",
    ],
    compare: ["Yalnızca karşılaştırma", "Comparison only"],
    used: ["Uyarılar için seçilen", "Selected for alerts"],
    monitor: ["İzle", "Monitor"],
    monitorText: [
      "Model uyarısını ve ilgili ürün/ekipmanı alır.",
      "Reads the model alert and related product/equipment.",
    ],
    plan: ["İncelemeyi seç", "Plan"],
    planText: [
      "Uygun ölçüm adaylarını önceliklendirir.",
      "Prioritizes allowed measurement candidates.",
    ],
    verify: ["Kanıtı doğrula", "Verify"],
    verifyText: [
      "Ölçüm değerini kaynak kayıtla karşılaştırır.",
      "Checks measurement value against the source record.",
    ],
    recommend: ["Öneri ver", "Recommend"],
    recommendText: [
      "Operatöre kısa kontrol önerisi verir.",
      "Returns concise operator check guidance.",
    ],
  };
  function render({ data, lang, fmt, pct, go }) {
    const M = data.meta,
      D = M.documentation,
      S = M.synthetic_model,
      R = M.source_model.random_forest;
    const tr = (k) =>
      local[k]?.[lang === "tr" ? 0 : 1] ||
      words[k]?.[lang === "tr" ? 0 : 1] ||
      k;
    const $ = (id) => document.getElementById(id);
    function el(tag, text, cls) {
      const n = document.createElement(tag);
      if (text != null) n.textContent = text;
      if (cls) n.className = cls;
      return n;
    }
    function replace(id, children) {
      $(id).replaceChildren(...children);
    }
    function badge(text, sim) {
      return el("span", text, "pill " + (sim ? "sim-pill" : ""));
    }
    function itemList(entries) {
      const dl = el("dl", null, "example-list");
      for (const [k, v] of entries) {
        dl.append(el("dt", k), el("dd", v));
      }
      return dl;
    }
    replace(
      "docsStats",
      [
        [M.source_rows, "actualRows"],
        [M.telemetry_rows, "synRows"],
        [M.cycles, "cycles"],
      ].map(([n, k]) => {
        let a = el("div");
        a.append(el("strong", fmt(n, 0)), el("span", tr(k)));
        return a;
      }),
    );
    function dataCard(title, number, label, body, entries, sim) {
      let a = el("article", null, "data-card");
      let h = el("header");
      h.append(badge(tr(sim ? "syn" : "real"), sim));
      a.append(h, el("h3", title), el("p", body));
      let n = el("div", null, "data-stat");
      n.append(el("strong", fmt(number, 0)), el("span", label));
      a.append(n, itemList(entries));
      return a;
    }
    const rcard = dataCard(
      tr("source"),
      M.source_rows,
      tr("actualRows"),
      tr("sourceInfo"),
      [
        [tr("date"), D.date_from + " → " + D.date_to],
        [tr("days"), fmt(D.recording_days, 0)],
        [tr("signals"), fmt(D.signal_count, 0)],
        [tr("events"), "ME / HE / UE"],
      ],
      false,
    );
    const a = el("a", "DOI · EnAS ↗");
    a.href = D.source_link;
    a.target = "_blank";
    a.rel = "noopener";
    rcard.append(a);
    const scard = dataCard(
      tr("syn"),
      M.telemetry_rows,
      tr("synRows"),
      tr("simInfo"),
      [
        [tr("cycles"), fmt(M.cycles, 0)],
        [tr("workOrders"), fmt(D.work_orders, 0)],
        [tr("stops"), fmt(D.stop_records, 0)],
        [tr("holds"), fmt(D.quality_holds, 0)],
      ],
      true,
    );
    replace("dataCards", [rcard, scard]);
    const raw = D.real_example,
      sim = D.synthetic_example;
    const ex1 = el("div", null, "doc-small-card");
    ex1.append(
      el("h3", tr("rawSample")),
      itemList([
        [tr("time"), raw.time],
        [
          tr("motor"),
          String(raw.C3) + " · " + tr(raw.C3 ? "codeOn" : "codeOff"),
        ],
        [
          tr("sensor"),
          String(raw.LS3) + " · " + tr(raw.LS3 ? "codeOn" : "codeOff"),
        ],
        [
          tr("vacuum"),
          String(raw.VA1) + " · " + tr(raw.VA1 ? "codeOn" : "codeOff"),
        ],
        [tr("variant"), String(raw.PV)],
      ]),
    );
    const ex2 = el("div", null, "doc-small-card");
    ex2.append(
      el("h3", tr("simSample")),
      itemList([
        [tr("barcode"), sim.barcode],
        [
          tr("weight"),
          fmt(sim.weight, 2) + " / " + fmt(sim.weight_target, 0) + " g",
        ],
        [tr("temp"), fmt(sim.temperature, 1) + " °C"],
        [tr("labelCheck"), tr(sim.label_ok ? "readOK" : "readFail")],
        [tr("result"), tr(sim.hold ? "hold" : "pass")],
      ]),
    );
    replace("exampleCards", [ex1, ex2]);
    function pipeline(id, items) {
      replace(
        id,
        items.map(([name, description], i) => {
          let a = el("div", null, "doc-step");
          a.append(
            el("span", String(i + 1).padStart(2, "0"), "step-num"),
            el("h3", tr(name)),
            el("p", tr(description)),
          );
          return a;
        }),
      );
    }
    pipeline("syntheticPipeline", [
      ["step1", "step1Text"],
      ["step2", "step2Text"],
      ["step3", "step3Text"],
      ["step4", "step4Text"],
    ]);
    pipeline("agentPipeline", [
      ["monitor", "monitorText"],
      ["plan", "planText"],
      ["verify", "verifyText"],
      ["recommend", "recommendText"],
    ]);
    const fileRows = [
      ["enas_events.csv", M.source_rows, "rawRows"],
      ["synthetic_events.csv", D.synthetic_events, "eventRows"],
      ["synthetic_telemetry.csv", M.telemetry_rows, "telemetryRows"],
      ["synthetic_quality.csv", D.quality_records, "qualityRows"],
      ["synthetic_downtime.csv", D.stop_records, "stopRows"],
    ];
    replace(
      "dataFiles",
      fileRows.map(([file, n, key]) => {
        let row = el("tr"),
          f = el("td");
        f.append(el("code", file));
        row.append(f, el("td", fmt(n, 0)), el("td", tr(key)));
        return row;
      }),
    );
    function modelCard(title, description, metric, detail, sim) {
      let a = el("article", null, "doc-model");
      let h = el("header");
      h.append(
        badge(tr(sim ? "syn" : "real"), sim),
        el("span", tr("operator"), "doc-role"),
      );
      a.append(h, el("h3", tr(title)), el("p", tr(description)));
      let m = el("div", null, "model-metrics");
      for (const k of ["precision", "recall", "f1"]) {
        let v = el("div");
        v.append(el("small", tr(k)), el("b", pct(metric[k])));
        m.append(v);
      }
      a.append(m, el("p", tr(detail), "metric-note"));
      return a;
    }
    // Use recorded confusion matrices to describe counts; no confusion between the two sources.
    const rr = modelCard("realRF", "realModel", R, "realValidation", false),
      sr = modelCard("synthRF", "synthModel", S, "syntheticValidation", true);
    const realNote = rr.querySelector(".metric-note"),
      synNote = sr.querySelector(".metric-note");
    const matrix = R.confusion;
    realNote.textContent =
      lang === "tr"
        ? `Testte ${D.source_test_errors} etiketli hata penceresinin ${matrix[1][1]} tanesi yakalandı; ${matrix[0][1]} yanlış uyarı oluştu.`
        : `Detected ${matrix[1][1]} of ${D.source_test_errors} labelled error windows; ${matrix[0][1]} false alerts.`;
    synNote.textContent =
      lang === "tr"
        ? `Kontrollü senaryoda ${S.positives} eklenen sapmanın ${Math.round(S.recall * S.positives)} tanesi yakalandı. Gerçek fabrika başarımı değildir.`
        : `Detected ${Math.round(S.recall * S.positives)} of ${S.positives} injected deviations in the controlled scenario. Not real factory performance.`;
    replace("docsModels", [rr, sr]);
    function split(title, nums) {
      let a = el("div", null, "split-card");
      a.append(el("h3", tr(title)));
      let track = el("div", null, "split-track");
      let legend = el("div", null, "split-legend");
      const total = nums.reduce((a, b) => a + b, 0);
      for (let i = 0; i < 3; i++) {
        let bar = el("i");
        bar.style.width = (nums[i] / total) * 100 + "%";
        track.append(bar);
        let label = el("span");
        label.append(
          el("i", null, "dot " + ["good", "warn", "simulated"][i]),
          el("span", tr(["train", "cal", "test"][i]) + " · " + fmt(nums[i], 0)),
        );
        legend.append(label);
      }
      a.append(track, legend);
      return a;
    }
    replace("validationSplit", [
      split("realSplit", [D.source_train, D.source_calibration, D.source_test]),
      split("simSplit", [S.train, S.calibration, S.test]),
    ]);
    const validationNote = el(
      "p",
      lang === "tr"
        ? `Eşik belirleme başlangıcı: ${D.calibration_start}; bağımsız test başlangıcı: ${D.test_start}. Sentetik eşik belirlemede sadece normal çevrimler kullanıldı (${M.cycles - S.train - S.calibration - S.test} enjeksiyonlu kalibrasyon çevrimi dışarıda).`
        : `Calibration begins: ${D.calibration_start}; independent test begins: ${D.test_start}. Synthetic calibration uses normal cycles only (${M.cycles - S.train - S.calibration - S.test} injected calibration cycles excluded).`,
      "doc-footnote",
    );
    $("validationSplit").append(validationNote);
    replace(
      "comparisonRows",
      [
        ["Random Forest", "real", R, true],
        ["Isolation Forest", "real", M.source_model.isolation_forest, false],
        ["Random Forest", "syn", S, true],
        ["Isolation Forest", "syn", S.comparison, false],
      ].map(([name, kind, m, used]) => {
        let r = el("tr");
        for (const text of [
          name,
          tr(kind),
          pct(m.precision),
          pct(m.recall),
          pct(m.f1),
          tr(used ? "used" : "compare"),
        ])
          r.append(el("td", text));
        return r;
      }),
    );
    $("docsBack").onclick = () => go("overview");
    for (const [button, source] of [
      ["copyInstall", "installCommands"],
      ["copyBuild", "buildCommands"],
      ["copyQwen", "qwenCommands"],
    ]) {
      $(button).onclick = async () => {
        try {
          await navigator.clipboard.writeText($(source).textContent);
          $(button).textContent = tr("copied");
          setTimeout(() => {
            $(button).textContent = tr("copy");
          }, 1400);
        } catch {
          const selection = window.getSelection(),
            range = document.createRange();
          range.selectNodeContents($(source));
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      };
    }
  }
  return { words, render };
})();
