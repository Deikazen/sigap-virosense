import type { Language } from './languageContext';

/**
 * Kamus teks antarmuka publik.
 *
 * Catatan privasi (PRIV-3): pilihan bahasa hanya disimpan di state React,
 * tidak di localStorage/sessionStorage/cookie. Refresh akan mengembalikan
 * bahasa ke default `id`.
 */
export const dictionaries: Record<Language, Record<string, string>> = {
  id: {
    'brand.name': 'SIGAP',
    'brand.mobile': 'SIGAP',
    'brand.admin': 'Admin',

    'lang.label': 'Pilih bahasa',
    'lang.id': 'Indonesia',
    'lang.en': 'English',

    'common.loginAdmin': 'Login Admin',
    'common.backHome': 'Kembali ke beranda',
    'common.notFilled': 'Belum diisi',

    'nav.home': 'Beranda',
    'nav.background': 'Latar Belakang',
    'nav.methodology': 'Metodologi',
    'nav.articles': 'Artikel Edukasi',
    'nav.screening': 'Skrining Awal',
    'nav.labs': 'Lab & Faskes',
    'nav.helpTitle': 'Butuh bantuan?',
    'nav.helpText': 'Informasi ini bukan pengganti konsultasi dokter.',
    'nav.adminLogin': 'Login Admin',
    'nav.openMenu': 'Buka menu navigasi',
    'nav.closeMenu': 'Tutup menu',
    'nav.mainLabel': 'Navigasi utama',

    'home.eyebrow': 'PROYEK IMUNOLOGI DAN VIROLOGI',
    'home.heroAlt':
      'Perisai bertanda centang dikelilingi virus, bakteri, dan jamur yang bergerak pelan',
    'home.title': 'Kenali gejala lebih awal, ambil langkah yang tepat.',
    'home.text':
      'Jawab pertanyaan singkat secara anonim untuk mendapatkan gambaran awal indikasi infeksi menular seksual, lengkap dengan rekomendasi pemeriksaan laboratorium dan lokasi faskes terdekat.',
    'home.start': 'Mulai skrining',
    'home.learn': 'Pelajari metodenya',
    'home.full':
      '**S**krining **I**nfeksi Menular Seksual, **G**ejala, dan **A**rahan **P**emeriksaan',
    'home.step1Title': 'Pilih keluhan utama',
    'home.step1Text': 'Jawab pertanyaan pembeda agar kelompok pemeriksaan lebih spesifik.',
    'home.step2Title': 'Sistem memproses',
    'home.step2Text': 'Aturan IF-THEN mencocokkan gejala pemicu.',
    'home.step3Title': 'Dapatkan arahan',
    'home.step3Text': 'Baca saran pemeriksaan lebih lanjut.',
    'home.noticeLabel': 'Penting:',
    'home.notice': 'Hasil skrining adalah informasi awal, bukan diagnosis medis.',

    'bg.eyebrow': 'MENGAPA SKRINING ITU PENTING',
    'bg.title': 'Latar Belakang',
    'bg.text':
      'Informasi yang tepat membantu Anda mengambil keputusan kesehatan dengan lebih percaya diri.',
    'bg.card1Title': 'Infeksi dapat tidak bergejala',
    'bg.card1Text': 'Beberapa infeksi tidak selalu menunjukkan keluhan pada tahap awal.',
    'bg.card2Title': 'Deteksi dini memberi manfaat',
    'bg.card2Text': 'Pemeriksaan dini memudahkan akses ke edukasi dan layanan kesehatan.',
    'bg.card3Title': 'Privasi Anda dihargai',
    'bg.card3Text': 'Gunakan alat ini sebagai ruang edukasi awal, bukan pengganti konsultasi.',

    'method.eyebrow': 'CARA KERJA SISTEM',
    'method.title': 'Metodologi',
    'method.text':
      'Sistem menggunakan aturan IF-THEN yang transparan dan tidak menghasilkan diagnosis.',
    'method.step1Title': 'Input gejala',
    'method.step1Text': 'Anda memilih gejala yang sesuai dengan kondisi.',
    'method.step2Title': 'Pencocokan aturan',
    'method.step2Text': 'Sistem mencocokkan gejala pemicu dalam basis aturan.',
    'method.step3Title': 'Gejala pendukung',
    'method.step3Text': 'Pendukung hanya menjadi konteks bila pemicu kelompok sesuai ada.',
    'method.step4Title': 'Rekomendasi',
    'method.step4Text': 'Sistem menampilkan saran pemeriksaan atau konsultasi.',

    'articles.eyebrow': 'PUSAT INFORMASI',
    'articles.title': 'Artikel Edukasi',
    'articles.text':
      'Bacaan ringkas untuk memahami kesehatan seksual secara bertanggung jawab.',
    'articles.badge': 'EDUKASI KESEHATAN',
    'articles.read': 'Baca artikel →',
    'articles.loading': 'Memuat artikel…',
    'articles.empty': 'Isi artikel belum tersedia.',
    'articles.back': '← Kembali ke daftar artikel',
    'articles.notFound': 'Artikel tidak ditemukan',
    'articles.notFoundText': 'Artikel mungkin belum diterbitkan atau sudah dihapus.',
    'articles.quizEyebrow': 'UJI PEMAHAMAN',
    'articles.quizTitle': 'Kuis Artikel',
    'articles.quizIntro': 'Pilih jawaban yang paling tepat. Jawaban Anda tidak disimpan.',
    'articles.quizNumber': 'Soal {number}',
    'articles.quizCorrect': 'Jawaban benar.',
    'articles.quizWrong': 'Jawaban belum tepat.',
    'articles.quizExplanation': 'Pembahasan',
    'articles.quizRetry': 'Ulangi kuis',
    'articles.a1Title': 'Memahami HIV dan pentingnya tes',
    'articles.a1Text': 'Pelajari kapan perlu mempertimbangkan pemeriksaan.',
    'articles.a2Title': 'Mengenal herpes genital',
    'articles.a2Text': 'Kenali alasan untuk segera berkonsultasi.',
    'articles.a3Title': 'Kutil kelamin dan HPV',
    'articles.a3Text': 'Pahami pilihan pemeriksaan yang tersedia.',

    'screen.eyebrow': 'SKRINING BERBASIS GEJALA',
    'screen.title': 'Pilih gejala yang dirasakan',
    'screen.text':
      'Jawab tiga tahap singkat: gejala umum, gejala khas, lalu riwayat perilaku. Sistem mempersempit kelompok pemeriksaan dan tidak menyimpan jawaban Anda.',
    'screen.selected': '{count} pilihan dipilih',
    'screen.loading': 'Memuat daftar gejala…',
    'screen.retry': 'Coba lagi',
    'screen.heading': 'Pilih satu atau beberapa opsi',
    'screen.hint':
      'Tidak yakin dengan suatu gejala? Anda dapat mengosongkannya. Hasil skrining bukan diagnosis.',
    'screen.loadError': 'Gagal memuat data gejala. Periksa koneksi lalu coba lagi.',
    'screen.clear': 'Kosongkan pilihan',
    'screen.submit': 'Lihat hasil skrining',
    'screen.submitting': 'Memproses…',
    'screen.error': 'Terjadi gangguan saat memproses skrining.',

    'screen.stepStart': 'Gejala umum',
    'screen.stepNarrow': 'Gejala khas',
    'screen.stepSigns': 'Riwayat perilaku',
    'screen.stepOf': 'Langkah {now} dari {total}',

    'screen.startTitle': 'Gejala umum apa yang Anda rasakan?',
    'screen.startHint':
      'Pilih satu yang paling mendekati. Jawaban ini mempersempit gejala khas yang perlu dicentang; riwayat perilaku ditanyakan terakhir.',
    'screen.start.paparan':
      'Pernah melakukan hal yang berisiko tertular (seks tanpa kondom, jarum suntik, transfusi)',
    'screen.start.flu':
      'Demam atau keluhan seperti flu (radang tenggorokan, pegal, lelah)',
    'screen.start.genital':
      'Ada keluhan di kelamin atau dubur (lepuh, luka, benjolan, gatal)',
    'screen.start.lanjut':
      'Keluhan berat atau infeksi berulang (TBC, cacar ular, jamur mulut, pneumonia, hasil tes HIV reaktif)',
    'screen.start.pembengkakan':
      'Kelenjar getah bening bengkak (leher, ketiak, atau lipat paha)',
    'screen.start.tidak_yakin': 'Tidak yakin atau tidak ada keluhan tertentu',

    'screen.narrowTitle': 'Mana yang paling sesuai?',
    'screen.narrowHint':
      'Pilih satu gambaran yang paling mirip. Kelompok yang tidak sesuai tidak akan disarankan.',
    'screen.distinguish.A':
      'Tidak ada keluhan khas; saya merasa pernah terpapar HIV dan ingin memeriksa.',
    'screen.distinguish.B':
      'Demam atau keluhan mirip flu yang muncul setelah kemungkinan paparan.',
    'screen.distinguish.C':
      'Keluhan berat atau infeksi berulang yang menetap.',
    'screen.distinguish.D':
      'Ada lepuh atau luka nyeri di kelamin/dubur, bisa kambuh.',
    'screen.distinguish.E':
      'Ada benjolan padat atau seperti kembang kol di kelamin/dubur.',
    'screen.distinguish.tidak_yakin': 'Tidak yakin atau tidak ada yang cocok',
    'screen.distinguish.tidak_ada_genital': 'Tidak ada masalah di kelamin atau dubur',
    'screen.pickOne': 'Pilih satu jawaban untuk melanjutkan.',

    'screen.checkTitle': 'Centang gejala khas yang sesuai',
    'screen.checkHint':
      'Gejala khas (pemicu) menentukan kelompok pemeriksaan. Gejala pendukung hanya menjadi alasan tambahan bila pemicunya sudah tercentang.',
    'screen.behaviorTitle': 'Riwayat perilaku',
    'screen.behaviorHint':
      'Pilih riwayat paparan atau perilaku yang pernah Anda alami. Ini bukan gejala, tetapi tetap menentukan pemeriksaan yang perlu dipertimbangkan.',
    'screen.triggerHeading': 'Tanda khas (pemicu)',
    'screen.triggerHint': 'Pilih tanda yang sesuai. Satu saja sudah memunculkan saran pemeriksaan kelompoknya.',
    'screen.supportHeading': 'Tanda pendukung',
    'screen.supportHint': 'Tanda ini tidak memicu saran sendirian, hanya memperkuat bila pemicu sudah dipilih.',
    'screen.noSigns': 'Tidak ada gejala khas untuk kelompok ini. Lanjutkan ke riwayat perilaku.',
    'screen.noExposure': 'Tidak ada pertanyaan riwayat perilaku untuk kelompok ini. Anda bisa langsung melihat hasil.',
    'screen.noOptions': 'Belum ada pilihan gejala umum yang tersedia.',
    'screen.timeTitle': 'Kapan paparan berisiko terakhir?',
    'screen.timeHint':
      'Opsional. Dihitung di browser dan tidak pernah dikirim atau disimpan.',
    'screen.time.tidak_tahu': 'Tidak ada atau tidak tahu',
    'screen.time.kurang_72_jam': 'Kurang dari 72 jam lalu',
    'screen.time.sampai_12_minggu': '72 jam sampai 12 minggu lalu',
    'screen.time.lebih_12_minggu': 'Lebih dari 12 minggu lalu',
    'screen.pepNow':
      'Paparan kurang dari 72 jam. Segera ke fasilitas kesehatan: tenaga kesehatan akan menilai kebutuhan PEP. PEP hanya efektif bila dimulai dalam 72 jam.',
    'screen.back': 'Kembali',
    'screen.next': 'Lanjut',
    'screen.pickSymptom':
      'Centang minimal satu gejala atau riwayat paparan, atau kembali dan ubah keluhan utama.',

    'result.narrowOne':
      'Satu kelompok pemeriksaan paling sesuai dengan jawaban Anda.',
    'result.narrowMany':
      'Belum bisa dipersempit ke satu kelompok. Beberapa kelompok masih mungkin dan perlu diperiksa.',
    'result.pepAlert': 'Paparan kurang dari 72 jam.',
    'result.pepText':
      'Segera ke fasilitas kesehatan. Tenaga kesehatan akan menilai kebutuhan PEP (pencegahan setelah paparan); PEP hanya efektif bila dimulai dalam 72 jam.',
    'result.summaryTitle': 'Ringkasan hasil',
    'result.stillPossible': 'Masih mungkin',
    'result.eliminated': 'Tidak terpicu',
    'result.primary': 'Utama',
    'result.eliminatedText': 'Tidak ada tanda atau riwayat khas yang dipilih.',
    'result.why': 'Kenapa muncul saran ini?',
    'result.whyRule':
      'Saran ini muncul karena Anda memilih tanda atau riwayat yang termasuk ciri khas pemeriksaan ini. Tanda atau riwayat lain yang Anda centang hanya menambah informasi, bukan alasan utamanya.',

    'result.eyebrow': 'HASIL SKRINING',
    'result.title': 'Kondisi yang perlu diperiksa',
    'result.text':
      'Ini adalah indikasi berdasarkan pilihan gejala Anda. Pemeriksaan tenaga kesehatan diperlukan untuk diagnosis.',
    'result.indication': 'Indikasi pemeriksaan',
    'result.matched': 'Gejala yang sesuai: {list}',
    'result.exposureMatched': 'Riwayat paparan: {list}',
    'result.additional': 'Gejala tambahan: {list}',
    'result.pemeriksaan': 'Pemeriksaan yang disarankan',
    'result.alasan': 'Alasan ilmiah',
    'result.window': 'Window period',
    'result.windowValue': 'Sampai {hari} hari setelah paparan',
    'result.emptyTitle': 'Belum ada kondisi yang perlu diperiksa dari pilihan ini',
    'result.emptyText':
      'Anda tetap dapat berkonsultasi atau melakukan tes kesehatan sesuai kebutuhan.',
    'result.noneTitle': 'Hasil belum tersedia',
    'result.noneText': 'Silakan mulai skrining untuk mendapatkan saran berdasarkan jawaban Anda.',
    'result.important': 'Penting:',
    'result.warning':
      'Ini bukan diagnosis. Tidak adanya gejala atau saran bukan berarti bebas infeksi. CDC menganjurkan semua orang berusia 13-64 tahun dites HIV sedikitnya satu kali. Sistem tidak mendiagnosis dan tidak menyarankan obat.',
    'result.retry': 'Ulangi Skrining',

    'consent.title': 'Izinkan statistik anonim',
    'consent.text':
      'Bila dicentang, aplikasi mengirim kategori hasil dan daftar kode gejala untuk menaikkan counter. Tidak ada identitas, riwayat per orang, atau tanggal paparan yang dikirim. Pilihan ini tidak memengaruhi hasil skrining.',
    'consent.sending': 'Mengirim statistik anonim…',
    'consent.sent': 'Terima kasih. Statistik anonim tercatat.',
    'consent.error': 'Statistik anonim gagal dikirim. Centang lagi untuk mencoba.',

    'labs.eyebrow': 'LANGKAH SETELAH SKRINING',
    'labs.title': 'Rekomendasi Lab & Faskes Terdekat',
    'labs.text':
      'Pahami pemeriksaan yang disarankan, lalu temukan fasilitas kesehatan terdekat untuk melakukannya. Lokasi Anda hanya dipakai di browser.',
    'labs.cardTitle': 'Konsultasi tenaga kesehatan',
    'labs.loading': 'Memuat rekomendasi pemeriksaan…',
    'labs.error': 'Rekomendasi pemeriksaan gagal dimuat. Muat ulang halaman untuk mencoba lagi.',
    'labs.empty': 'Belum ada rekomendasi pemeriksaan yang diterbitkan.',
    'labs.tindakLanjut': 'Tindak lanjut',

    'faskes.title': 'Cari Faskes',
    'faskes.text':
      'Gunakan filter kota, layanan, atau lokasi saat ini untuk menemukan faskes yang sesuai. Data faskes berasal dari pengelola dan hanya yang berstatus terbit yang ditampilkan.',
    'faskes.resultTitle': 'Faskes terdekat untuk pemeriksaan',
    'faskes.resultText':
      'Pilih kota atau gunakan lokasi Anda agar faskes diurutkan dari yang terdekat. Hubungi faskes untuk memastikan layanan dan jadwal.',
    'faskes.loading': 'Memuat data faskes…',
    'faskes.error': 'Gagal memuat data faskes. Periksa koneksi lalu coba lagi.',
    'faskes.empty':
      'Belum ada faskes terbit yang cocok dengan pilihan ini. Coba pilih kota lain atau hapus filter.',
    'faskes.filterCity': 'Kota',
    'faskes.allCities': 'Semua kota',
    'faskes.filterService': 'Cari layanan',
    'faskes.servicePlaceholder': 'Contoh: tes HIV',
    'faskes.filterAnonim': 'Layanan anonim',
    'faskes.filterTesMandiri': 'Tes mandiri',
    'faskes.useLocation': 'Gunakan lokasi saya',
    'faskes.locationLoading': 'Mendeteksi lokasi…',
    'faskes.locationError': 'Lokasi tidak dapat diakses. Pilih kota secara manual.',
    'faskes.locationActive':
      'Faskes diurutkan dari lokasi Anda. Koordinat tidak dikirim ke server.',
    'faskes.locationPrivacy':
      'Lokasi hanya dipakai di browser ini untuk mengurutkan jarak dan tidak dikirim ke server. Bila lokasi ditolak, pilih kota secara manual.',
    'faskes.resetLocation': 'Hapus lokasi',
    'faskes.distanceKm': '{value} km',
    'faskes.distanceM': '{value} m',
    'faskes.verified': 'Diverifikasi {date}',
    'faskes.anonymousBadge': 'Anonim',
    'faskes.selfTestBadge': 'Tes mandiri',
    'faskes.servicesLabel': 'Layanan',
    'faskes.contactLabel': 'Kontak',
    'faskes.hoursLabel': 'Jam operasional',
    'faskes.showMap': 'Tampilkan peta',
    'faskes.hideMap': 'Sembunyikan peta',
    'faskes.openMap': 'Buka di OpenStreetMap',
    'faskes.mapNote': 'Peta dimuat dari OpenStreetMap hanya setelah Anda membukanya.',
    'faskes.mapLabel': 'Peta faskes',
    'faskes.overviewNote':
      'Peta memakai tile OpenStreetMap (pihak ketiga). Lokasi Anda hanya dipakai di browser dan tidak dikirim ke server.',
    'faskes.overviewEmpty': 'Belum ada faskes dengan koordinat untuk ditampilkan di peta.',
    'faskes.yourLocation': 'Lokasi Anda',
    'faskes.mapTitle': 'Peta {name}',
    'faskes.noCoordinates': 'Koordinat belum tersedia.',
    'faskes.viewAll': 'Lihat semua faskes',
    'faskes.count': '{count} faskes',
    'faskes.topResults': 'Menampilkan {count} dari {total} faskes',
    'faskes.type.rumah_sakit': 'Rumah sakit',
    'faskes.type.klinik': 'Klinik',
    'faskes.type.puskesmas': 'Puskesmas',
    'faskes.type.lab': 'Laboratorium',
    'faskes.type.vct': 'Layanan VCT',
    'faskes.type.lainnya': 'Lainnya',

    'footer.collapse': 'Tutup',
    'footer.expand': 'Buka',

    'group.A': 'Risiko paparan HIV',
    'group.B': 'Indikasi terkait HIV',
    'group.C': 'Indikasi terkait HIV',
    'group.D': 'Indikasi herpes genital',
    'group.E': 'Indikasi kutil kelamin / HPV',
  },

  en: {
    'brand.name': 'SIGAP',
    'brand.mobile': 'SIGAP',
    'brand.admin': 'Admin',

    'lang.label': 'Choose language',
    'lang.id': 'Indonesian',
    'lang.en': 'English',

    'common.loginAdmin': 'Admin Login',
    'common.backHome': 'Back to home',
    'common.notFilled': 'Not filled in',

    'nav.home': 'Home',
    'nav.background': 'Background',
    'nav.methodology': 'Methodology',
    'nav.articles': 'Educational Articles',
    'nav.screening': 'Initial Screening',
    'nav.labs': 'Lab & Facilities',
    'nav.helpTitle': 'Need help?',
    'nav.helpText': 'This information is not a substitute for a doctor consultation.',
    'nav.adminLogin': 'Admin Login',
    'nav.openMenu': 'Open navigation menu',
    'nav.closeMenu': 'Close menu',
    'nav.mainLabel': 'Main navigation',

    'home.eyebrow': 'IMMUNOLOGY AND VIROLOGY PROJECT',
    'home.heroAlt':
      'A check-marked shield surrounded by slowly moving viruses, bacteria and fungi',
    'home.title': 'Recognise symptoms earlier, take the right step.',
    'home.text':
      'Answer a few short questions to get initial information and recommended follow-up testing.',
    'home.start': 'Start screening',
    'home.learn': 'Learn the method',
    'home.full': 'STI Screening, Symptoms, and Guidance for Examination',
    'home.step1Title': 'Choose the main complaint',
    'home.step1Text': 'Answer a distinguishing question to narrow the screening groups.',
    'home.step2Title': 'System processes',
    'home.step2Text': 'IF-THEN rules match the trigger symptoms.',
    'home.step3Title': 'Get guidance',
    'home.step3Text': 'Read the recommended follow-up tests.',
    'home.noticeLabel': 'Important:',
    'home.notice': 'Screening results are initial information, not a medical diagnosis.',

    'bg.eyebrow': 'WHY SCREENING MATTERS',
    'bg.title': 'Background',
    'bg.text':
      'Accurate information helps you make health decisions with more confidence.',
    'bg.card1Title': 'Infections can be asymptomatic',
    'bg.card1Text':
      'Some infections do not always cause complaints in the early stage.',
    'bg.card2Title': 'Early detection helps',
    'bg.card2Text':
      'Early testing makes it easier to access education and health services.',
    'bg.card3Title': 'Your privacy is respected',
    'bg.card3Text':
      'Use this tool as an initial education space, not a substitute for consultation.',

    'method.eyebrow': 'HOW THE SYSTEM WORKS',
    'method.title': 'Methodology',
    'method.text':
      'The system uses transparent IF-THEN rules and does not produce a diagnosis.',
    'method.step1Title': 'Symptom input',
    'method.step1Text': 'You select the symptoms that match your condition.',
    'method.step2Title': 'Rule matching',
    'method.step2Text': 'The system matches trigger symptoms in the rule base.',
    'method.step3Title': 'Supporting symptoms',
    'method.step3Text':
      'Supporting symptoms only provide context when a matching group trigger is present.',
    'method.step4Title': 'Recommendation',
    'method.step4Text': 'The system displays suggested testing or consultation.',

    'articles.eyebrow': 'INFORMATION CENTRE',
    'articles.title': 'Educational Articles',
    'articles.text': 'Short reads to understand sexual health responsibly.',
    'articles.badge': 'HEALTH EDUCATION',
    'articles.read': 'Read article →',
    'articles.loading': 'Loading articles…',
    'articles.empty': 'Article content is not available yet.',
    'articles.back': '← Back to article list',
    'articles.notFound': 'Article not found',
    'articles.notFoundText': 'The article may not be published yet or has been removed.',
    'articles.quizEyebrow': 'KNOWLEDGE CHECK',
    'articles.quizTitle': 'Article Quiz',
    'articles.quizIntro': 'Choose the best answer. Your answers are not stored.',
    'articles.quizNumber': 'Question {number}',
    'articles.quizCorrect': 'Correct answer.',
    'articles.quizWrong': 'Not quite right.',
    'articles.quizExplanation': 'Explanation',
    'articles.quizRetry': 'Retry quiz',
    'articles.a1Title': 'Understanding HIV and the importance of testing',
    'articles.a1Text': 'Learn when to consider testing.',
    'articles.a2Title': 'Getting to know genital herpes',
    'articles.a2Text': 'Know the reasons to consult promptly.',
    'articles.a3Title': 'Genital warts and HPV',
    'articles.a3Text': 'Understand the available testing options.',

    'screen.eyebrow': 'SYMPTOM-BASED SCREENING',
    'screen.title': 'Select the symptoms you are experiencing',
    'screen.text':
      'Answer three short stages: general symptoms, typical symptoms, then behavior history. The system narrows the relevant screening groups and does not store your answers.',
    'screen.selected': '{count} options selected',
    'screen.loading': 'Loading symptom list…',
    'screen.retry': 'Try again',
    'screen.heading': 'Select one or more options',
    'screen.hint':
      'Not sure about a symptom? You can leave it unchecked. Screening results are not a diagnosis.',
    'screen.loadError': 'Failed to load symptom data. Check your connection and try again.',
    'screen.clear': 'Clear selection',
    'screen.submit': 'View screening results',
    'screen.submitting': 'Processing…',
    'screen.error': 'Something went wrong while processing the screening.',

    'screen.stepStart': 'General symptoms',
    'screen.stepNarrow': 'Typical symptoms',
    'screen.stepSigns': 'Behavior history',
    'screen.stepOf': 'Step {now} of {total}',

    'screen.startTitle': 'Which general symptom applies to you?',
    'screen.startHint':
      'Choose the closest one. This narrows the typical symptoms to tick; behavior history is asked last.',
    'screen.start.paparan':
      'I had a risky exposure (unprotected sex, shared needles, transfusion)',
    'screen.start.flu':
      'Fever or flu-like complaints (sore throat, body aches, fatigue)',
    'screen.start.genital':
      'Something in the genital or anal area (blister, sore, lump, itching)',
    'screen.start.lanjut':
      'Severe complaints or repeated infections (TB, shingles, oral thrush, pneumonia, reactive HIV test)',
    'screen.start.pembengkakan':
      'Swollen lymph nodes (neck, armpit, or groin)',
    'screen.start.tidak_yakin': 'Not sure or no specific complaint',

    'screen.narrowTitle': 'Which one fits best?',
    'screen.narrowHint':
      'Choose the closest description. Groups that do not fit will not be recommended.',
    'screen.distinguish.A':
      'No typical complaint; I think I had an HIV exposure and want to get tested.',
    'screen.distinguish.B':
      'Fever or flu-like complaints appearing after a possible exposure.',
    'screen.distinguish.C': 'Severe or repeated infections that persist.',
    'screen.distinguish.D':
      'Painful blisters or sores in the genital/anal area, possibly recurring.',
    'screen.distinguish.E':
      'Firm or cauliflower-like lumps in the genital/anal area.',
    'screen.distinguish.tidak_yakin': 'Not sure or nothing fits',
    'screen.distinguish.tidak_ada_genital': 'No problem in the genital or anal area',
    'screen.pickOne': 'Choose one answer to continue.',

    'screen.checkTitle': 'Tick the typical symptoms that apply',
    'screen.checkHint':
      'Typical (trigger) symptoms determine the screening group. Supporting symptoms only add context when a trigger is already ticked.',
    'screen.behaviorTitle': 'Behavior history',
    'screen.behaviorHint':
      'Select any exposure or behavior history that applies to you. This is not a symptom, but it still determines which tests should be considered.',
    'screen.triggerHeading': 'Trigger signs',
    'screen.triggerHint': 'Select the signs that apply. A single trigger already raises that group’s testing advice.',
    'screen.supportHeading': 'Supporting signs',
    'screen.supportHint': 'These signs never trigger advice alone; they only add context when a trigger is selected.',
    'screen.noSigns': 'No typical symptoms for this group. Continue to behavior history.',
    'screen.noExposure': 'No behavior-history questions for this group. You can continue to the result.',
    'screen.noOptions': 'No general symptom options are available yet.',
    'screen.timeTitle': 'When was the last risky exposure?',
    'screen.timeHint':
      'Optional. Calculated in your browser and never sent or stored.',
    'screen.time.tidak_tahu': 'None or not sure',
    'screen.time.kurang_72_jam': 'Less than 72 hours ago',
    'screen.time.sampai_12_minggu': '72 hours to 12 weeks ago',
    'screen.time.lebih_12_minggu': 'More than 12 weeks ago',
    'screen.pepNow':
      'Exposure was less than 72 hours ago. Go to a health facility promptly: a clinician will assess whether PEP is needed. PEP is only effective if started within 72 hours.',
    'screen.back': 'Back',
    'screen.next': 'Next',
    'screen.pickSymptom':
      'Tick at least one symptom or exposure history, or go back and change your main complaint.',

    'result.narrowOne':
      'One screening group best matches your answers.',
    'result.narrowMany':
      'This could not be narrowed to one group. Several groups are still possible and need review.',
    'result.pepAlert': 'Exposure was less than 72 hours ago.',
    'result.pepText':
      'Go to a health facility promptly. A clinician will assess whether PEP (post-exposure prevention) is needed; PEP is only effective if started within 72 hours.',
    'result.summaryTitle': 'Result summary',
    'result.stillPossible': 'Still possible',
    'result.eliminated': 'Not triggered',
    'result.primary': 'Main',
    'result.eliminatedText': 'No typical sign or history was selected.',
    'result.why': 'Why am I seeing this suggestion?',
    'result.whyRule':
      'This suggestion appears because you selected a sign or history that is typical for this examination. Other signs or history items you selected only add information; they are not the main reason.',

    'result.eyebrow': 'SCREENING RESULTS',
    'result.title': 'Conditions that need evaluation',
    'result.text':
      'These are indications based on your symptom selections. Examination by a health professional is required for diagnosis.',
    'result.indication': 'Testing indication',
    'result.matched': 'Matching symptoms: {list}',
    'result.exposureMatched': 'Exposure history: {list}',
    'result.additional': 'Additional symptoms: {list}',
    'result.pemeriksaan': 'Recommended test',
    'result.alasan': 'Scientific rationale',
    'result.window': 'Window period',
    'result.windowValue': 'Up to {hari} days after exposure',
    'result.emptyTitle': 'No condition requiring evaluation was identified from these selections',
    'result.emptyText':
      'You can still consult a health professional or take a health test as needed.',
    'result.noneTitle': 'Results not available yet',
    'result.noneText':
      'Please start the screening to get recommendations based on your answers.',
    'result.important': 'Important:',
    'result.warning':
      'This is not a diagnosis. The absence of symptoms or recommendations does not mean you are free of infection. CDC recommends that everyone aged 13-64 be tested for HIV at least once. The system does not diagnose and does not recommend medication.',
    'result.retry': 'Repeat Screening',

    'consent.title': 'Allow anonymous statistics',
    'consent.text':
      'If checked, the app sends the result category and a list of symptom codes to increase counters. No identity, per-person history, or exposure date is sent. This choice does not affect your screening result.',
    'consent.sending': 'Sending anonymous statistics…',
    'consent.sent': 'Thank you. Anonymous statistics recorded.',
    'consent.error': 'Anonymous statistics could not be sent. Check again to retry.',

    'labs.eyebrow': 'NEXT STEP AFTER SCREENING',
    'labs.title': 'Lab Recommendations & Nearby Facilities',
    'labs.text':
      'Understand the recommended tests, then find the nearest health facility to get them. Your location is only used in the browser.',
    'labs.cardTitle': 'Consult a health professional',
    'labs.loading': 'Loading test recommendations…',
    'labs.error': 'Test recommendations could not be loaded. Reload the page to try again.',
    'labs.empty': 'No published test recommendations yet.',
    'labs.tindakLanjut': 'Follow-up',

    'faskes.title': 'Find a Facility',
    'faskes.text':
      'Use the city, service, or current location filters to find a suitable facility. Facility data is managed by the administrator and only published entries are shown.',
    'faskes.resultTitle': 'Nearby facilities for testing',
    'faskes.resultText':
      'Select a city or use your location to sort facilities by distance. Contact the facility to confirm services and opening hours.',
    'faskes.loading': 'Loading facility data…',
    'faskes.error': 'Failed to load facility data. Check your connection and try again.',
    'faskes.empty':
      'No published facility matches these filters. Try another city or clear the filters.',
    'faskes.filterCity': 'City',
    'faskes.allCities': 'All cities',
    'faskes.filterService': 'Search service',
    'faskes.servicePlaceholder': 'Example: HIV test',
    'faskes.filterAnonim': 'Anonymous service',
    'faskes.filterTesMandiri': 'Self-testing',
    'faskes.useLocation': 'Use my location',
    'faskes.locationLoading': 'Detecting location…',
    'faskes.locationError': 'Location is unavailable. Please select a city manually.',
    'faskes.locationActive':
      'Facilities are sorted by distance from your location. Coordinates are not sent to the server.',
    'faskes.locationPrivacy':
      'Your location is only used in this browser to sort distances and is not sent to the server. If location is denied, select a city manually.',
    'faskes.resetLocation': 'Clear location',
    'faskes.distanceKm': '{value} km',
    'faskes.distanceM': '{value} m',
    'faskes.verified': 'Verified {date}',
    'faskes.anonymousBadge': 'Anonymous',
    'faskes.selfTestBadge': 'Self-testing',
    'faskes.servicesLabel': 'Services',
    'faskes.contactLabel': 'Contact',
    'faskes.hoursLabel': 'Opening hours',
    'faskes.showMap': 'Show map',
    'faskes.hideMap': 'Hide map',
    'faskes.openMap': 'Open in OpenStreetMap',
    'faskes.mapNote': 'The map is loaded from OpenStreetMap only after you open it.',
    'faskes.mapLabel': 'Facility map',
    'faskes.overviewNote':
      'The map uses OpenStreetMap tiles (third party). Your location is only used in the browser and is not sent to the server.',
    'faskes.overviewEmpty': 'No facility with coordinates is available for the map.',
    'faskes.yourLocation': 'Your location',
    'faskes.mapTitle': 'Map of {name}',
    'faskes.noCoordinates': 'Coordinates are not available.',
    'faskes.viewAll': 'View all facilities',
    'faskes.count': '{count} facilities',
    'faskes.topResults': 'Showing {count} of {total} facilities',
    'faskes.type.rumah_sakit': 'Hospital',
    'faskes.type.klinik': 'Clinic',
    'faskes.type.puskesmas': 'Community health centre',
    'faskes.type.lab': 'Laboratory',
    'faskes.type.vct': 'VCT service',
    'faskes.type.lainnya': 'Other',

    'footer.collapse': 'Hide',
    'footer.expand': 'Show',

    'group.A': 'Risk of HIV exposure',
    'group.B': 'HIV-related indication',
    'group.C': 'HIV-related indication',
    'group.D': 'Genital herpes indication',
    'group.E': 'Genital warts / HPV indication',
  },
};
