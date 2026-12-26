import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const packsDir = path.resolve(here, '../../language-packs');
const source = JSON.parse(await readFile(path.join(packsDir, 'spanish.json'), 'utf8'));

// Written directly for the travel phrase bank; Ollama is used only at study time for examples.
const translations = {
  de: {
    name: 'German', country: 'Germany', title: 'German for travel',
    words: [
      'Bitte', 'Danke', 'Hallo', 'Ausgang', 'Toilette', 'Eins', 'Zwei', 'Drei', 'Ja', 'Nein', 'Entschuldigung', 'Es tut mir leid', 'Auf Wiedersehen', 'Guten Morgen', 'Guten Tag', 'Guten Abend', 'Hilfe', 'Wo?', 'Was?', 'Wann?', 'Wie viel?', 'Hier', 'Dort', 'Das hier', 'Das da', 'Ich', 'Sie', 'Wir', 'Wasser', 'Essen', 'Speisekarte', 'Rechnung', 'Restaurant', 'Hotel', 'Zimmer', 'Schlüssel', 'Reservierung', 'Taxi', 'Bus', 'Zug', 'Bahnhof', 'Flughafen', 'Fahrkarte', 'Straße', 'Karte', 'Links', 'Rechts', 'Geradeaus', 'In der Nähe', 'Weit weg', 'Geöffnet', 'Geschlossen', 'Heute', 'Morgen', 'Jetzt', 'Später', 'Ich möchte', 'Ich brauche', 'Ich habe', 'Ich habe nicht', 'Ich verstehe', 'Ich verstehe nicht', 'Ich spreche', 'Ich spreche nicht', 'Ich suche', 'Ich gehe nach', 'Ich kann', 'Ich kann nicht', 'Ich weiß', 'Ich weiß nicht', 'Können Sie mir helfen?', 'Sprechen Sie Englisch?', 'Ich habe mich verlaufen', 'Ich bin krank', 'Arzt/Ärztin', 'Apotheke', 'Polizei', 'Notfall', 'Geld', 'Kreditkarte', 'Bargeld', 'Preis', 'Günstig', 'Teuer', 'Noch eins/Noch eine', 'Genug', 'Frühstück', 'Mittagessen', 'Abendessen', 'Kaffee', 'Tee', 'Milch', 'Brot', 'Hähnchen', 'Fisch', 'Vegetarisch', 'Heiß', 'Kalt', 'Lecker', 'Wasser, bitte',
    ],
  },
  fi: {
    name: 'Finnish', country: 'Finland', title: 'Finnish for travel',
    words: [
      'Ole hyvä', 'Kiitos', 'Hei', 'Uloskäynti', 'WC', 'Yksi', 'Kaksi', 'Kolme', 'Kyllä', 'Ei', 'Anteeksi', 'Olen pahoillani', 'Näkemiin', 'Hyvää huomenta', 'Hyvää iltapäivää', 'Hyvää iltaa', 'Apua', 'Missä?', 'Mitä?', 'Milloin?', 'Kuinka paljon?', 'Tässä', 'Tuolla', 'Tämä', 'Tuo', 'Minä', 'Te', 'Me', 'Vesi', 'Ruoka', 'Ruokalista', 'Lasku', 'Ravintola', 'Hotelli', 'Huone', 'Avain', 'Varaus', 'Taksi', 'Bussi', 'Juna', 'Asema', 'Lentokenttä', 'Lippu', 'Katu', 'Kartta', 'Vasen', 'Oikea', 'Suoraan', 'Lähellä', 'Kaukana', 'Auki', 'Suljettu', 'Tänään', 'Huomenna', 'Nyt', 'Myöhemmin', 'Haluan', 'Tarvitsen', 'Minulla on', 'Minulla ei ole', 'Ymmärrän', 'En ymmärrä', 'Puhun', 'En puhu', 'Etsin', 'Olen menossa', 'Voin', 'En voi', 'Tiedän', 'En tiedä', 'Voitteko auttaa minua?', 'Puhutteko englantia?', 'Olen eksyksissä', 'Olen sairas', 'Lääkäri', 'Apteekki', 'Poliisi', 'Hätätilanne', 'Raha', 'Luottokortti', 'Käteinen', 'Hinta', 'Halpa', 'Kallis', 'Yksi lisää', 'Riittää', 'Aamiainen', 'Lounas', 'Illallinen', 'Kahvi', 'Tee', 'Maito', 'Leipä', 'Kana', 'Kala', 'Kasvissyöjä', 'Kuuma', 'Kylmä', 'Herkullinen', 'Vettä, kiitos',
    ],
  },
  sv: {
    name: 'Swedish', country: 'Sweden', title: 'Swedish for travel',
    words: [
      'Snälla', 'Tack', 'Hej', 'Utgång', 'Toalett', 'Ett', 'Två', 'Tre', 'Ja', 'Nej', 'Ursäkta mig', 'Förlåt', 'Hej då', 'God morgon', 'God eftermiddag', 'God kväll', 'Hjälp', 'Var?', 'Vad?', 'När?', 'Hur mycket?', 'Här', 'Där', 'Det här', 'Det där', 'Jag', 'Ni', 'Vi', 'Vatten', 'Mat', 'Meny', 'Notan', 'Restaurang', 'Hotell', 'Rum', 'Nyckel', 'Bokning', 'Taxi', 'Buss', 'Tåg', 'Station', 'Flygplats', 'Biljett', 'Gata', 'Karta', 'Vänster', 'Höger', 'Rakt fram', 'Nära', 'Långt bort', 'Öppet', 'Stängt', 'I dag', 'I morgon', 'Nu', 'Senare', 'Jag vill', 'Jag behöver', 'Jag har', 'Jag har inte', 'Jag förstår', 'Jag förstår inte', 'Jag talar', 'Jag talar inte', 'Jag letar efter', 'Jag ska till', 'Jag kan', 'Jag kan inte', 'Jag vet', 'Jag vet inte', 'Kan du hjälpa mig?', 'Talar du engelska?', 'Jag har gått vilse', 'Jag är sjuk', 'Läkare', 'Apotek', 'Polis', 'Nödsituation', 'Pengar', 'Kreditkort', 'Kontanter', 'Pris', 'Billig', 'Dyr', 'En till', 'Tillräckligt', 'Frukost', 'Lunch', 'Middag', 'Kaffe', 'Te', 'Mjölk', 'Bröd', 'Kyckling', 'Fisk', 'Vegetarisk', 'Varm', 'Kall', 'God', 'Vatten, tack',
    ],
  },
  ar: {
    name: 'Arabic', country: 'Algeria', title: 'Arabic for travel',
    words: [
      'من فضلك', 'شكرًا', 'مرحبًا', 'مخرج', 'حمّام', 'واحد', 'اثنان', 'ثلاثة', 'نعم', 'لا', 'عذرًا', 'أنا آسف/آسفة', 'إلى اللقاء', 'صباح الخير', 'مساء الخير', 'مساء الخير', 'مساعدة', 'أين؟', 'ماذا؟', 'متى؟', 'بكم؟', 'هنا', 'هناك', 'هذا', 'ذلك', 'أنا', 'حضرتك', 'نحن', 'ماء', 'طعام', 'قائمة الطعام', 'الفاتورة', 'مطعم', 'فندق', 'غرفة', 'مفتاح', 'حجز', 'سيارة أجرة', 'حافلة', 'قطار', 'محطة', 'مطار', 'تذكرة', 'شارع', 'خريطة', 'يسار', 'يمين', 'إلى الأمام', 'قريب', 'بعيد', 'مفتوح', 'مغلق', 'اليوم', 'غدًا', 'الآن', 'لاحقًا', 'أريد', 'أحتاج', 'لديّ', 'ليس لديّ', 'أفهم', 'لا أفهم', 'أتكلم', 'لا أتكلم', 'أبحث عن', 'أنا ذاهب/ذاهبة إلى', 'أستطيع', 'لا أستطيع', 'أعرف', 'لا أعرف', 'هل يمكنك مساعدتي؟', 'هل تتحدث الإنجليزية؟', 'أنا تائه/تائهة', 'أنا مريض/مريضة', 'طبيب/طبيبة', 'صيدلية', 'الشرطة', 'حالة طوارئ', 'مال', 'بطاقة ائتمان', 'نقدًا', 'السعر', 'رخيص', 'غالي', 'واحد آخر/واحدة أخرى', 'يكفي', 'فطور', 'غداء', 'عشاء', 'قهوة', 'شاي', 'حليب', 'خبز', 'دجاج', 'سمك', 'نباتي', 'ساخن', 'بارد', 'لذيذ', 'ماء، من فضلك',
    ],
  },
  id: {
    name: 'Indonesian', country: 'Indonesia', title: 'Indonesian for travel',
    words: [
      'Tolong', 'Terima kasih', 'Halo', 'Pintu keluar', 'Kamar mandi', 'Satu', 'Dua', 'Tiga', 'Ya', 'Tidak', 'Permisi', 'Maaf', 'Sampai jumpa', 'Selamat pagi', 'Selamat siang', 'Selamat malam', 'Tolong', 'Di mana?', 'Apa?', 'Kapan?', 'Berapa?', 'Di sini', 'Di sana', 'Ini', 'Itu', 'Saya', 'Anda', 'Kami', 'Air', 'Makanan', 'Menu', 'Tagihan', 'Restoran', 'Hotel', 'Kamar', 'Kunci', 'Reservasi', 'Taksi', 'Bus', 'Kereta', 'Stasiun', 'Bandara', 'Tiket', 'Jalan', 'Peta', 'Kiri', 'Kanan', 'Lurus', 'Dekat', 'Jauh', 'Buka', 'Tutup', 'Hari ini', 'Besok', 'Sekarang', 'Nanti', 'Saya mau', 'Saya perlu', 'Saya punya', 'Saya tidak punya', 'Saya mengerti', 'Saya tidak mengerti', 'Saya berbicara', 'Saya tidak berbicara', 'Saya mencari', 'Saya akan pergi ke', 'Saya bisa', 'Saya tidak bisa', 'Saya tahu', 'Saya tidak tahu', 'Bisakah Anda membantu saya?', 'Apakah Anda bisa berbahasa Inggris?', 'Saya tersesat', 'Saya sakit', 'Dokter', 'Apotek', 'Polisi', 'Darurat', 'Uang', 'Kartu kredit', 'Uang tunai', 'Harga', 'Murah', 'Mahal', 'Satu lagi', 'Cukup', 'Sarapan', 'Makan siang', 'Makan malam', 'Kopi', 'Teh', 'Susu', 'Roti', 'Ayam', 'Ikan', 'Vegetarian', 'Panas', 'Dingin', 'Enak', 'Air, tolong',
    ],
  },
  vi: {
    name: 'Vietnamese', country: 'Vietnam', title: 'Vietnamese for travel',
    words: [
      'Làm ơn', 'Cảm ơn', 'Xin chào', 'Lối ra', 'Nhà vệ sinh', 'Một', 'Hai', 'Ba', 'Có', 'Không', 'Xin lỗi', 'Tôi xin lỗi', 'Tạm biệt', 'Chào buổi sáng', 'Chào buổi chiều', 'Chào buổi tối', 'Giúp tôi với', 'Ở đâu?', 'Cái gì?', 'Khi nào?', 'Bao nhiêu?', 'Ở đây', 'Ở đó', 'Cái này', 'Cái đó', 'Tôi', 'Bạn', 'Chúng tôi', 'Nước', 'Đồ ăn', 'Thực đơn', 'Hóa đơn', 'Nhà hàng', 'Khách sạn', 'Phòng', 'Chìa khóa', 'Đặt chỗ', 'Taxi', 'Xe buýt', 'Tàu hỏa', 'Nhà ga', 'Sân bay', 'Vé', 'Đường phố', 'Bản đồ', 'Trái', 'Phải', 'Đi thẳng', 'Gần', 'Xa', 'Mở cửa', 'Đóng cửa', 'Hôm nay', 'Ngày mai', 'Bây giờ', 'Sau đó', 'Tôi muốn', 'Tôi cần', 'Tôi có', 'Tôi không có', 'Tôi hiểu', 'Tôi không hiểu', 'Tôi nói', 'Tôi không nói', 'Tôi đang tìm', 'Tôi sẽ đi đến', 'Tôi có thể', 'Tôi không thể', 'Tôi biết', 'Tôi không biết', 'Bạn có thể giúp tôi không?', 'Bạn có nói tiếng Anh không?', 'Tôi bị lạc', 'Tôi bị ốm', 'Bác sĩ', 'Hiệu thuốc', 'Cảnh sát', 'Trường hợp khẩn cấp', 'Tiền', 'Thẻ tín dụng', 'Tiền mặt', 'Giá', 'Rẻ', 'Đắt', 'Thêm một cái', 'Đủ rồi', 'Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Cà phê', 'Trà', 'Sữa', 'Bánh mì', 'Thịt gà', 'Cá', 'Món chay', 'Nóng', 'Lạnh', 'Ngon', 'Cho tôi nước với',
    ],
  },
  sw: {
    name: 'Swahili', country: 'Kenya', title: 'Swahili for travel',
    words: [
      'Tafadhali', 'Asante', 'Hujambo', 'Toka', 'Choo', 'Moja', 'Mbili', 'Tatu', 'Ndiyo', 'Hapana', 'Samahani', 'Pole', 'Kwaheri', 'Habari za asubuhi', 'Habari za mchana', 'Habari za jioni', 'Msaada', 'Wapi?', 'Nini?', 'Lini?', 'Bei gani?', 'Hapa', 'Pale', 'Hiki', 'Kile', 'Mimi', 'Wewe', 'Sisi', 'Maji', 'Chakula', 'Menyu', 'Bili', 'Mgahawa', 'Hoteli', 'Chumba', 'Ufunguo', 'Hifadhi', 'Teksi', 'Basi', 'Treni', 'Kituo', 'Uwanja wa ndege', 'Tiketi', 'Barabara', 'Ramani', 'Kushoto', 'Kulia', 'Moja kwa moja', 'Karibu', 'Mbali', 'Wazi', 'Imefungwa', 'Leo', 'Kesho', 'Sasa', 'Baadaye', 'Nataka', 'Nahitaji', 'Nina', 'Sina', 'Ninaelewa', 'Sielewi', 'Ninazungumza', 'Sizungumzi', 'Natafuta', 'Ninaenda', 'Naweza', 'Siwezi', 'Najua', 'Sijui', 'Unaweza kunisaidia?', 'Unazungumza Kiingereza?', 'Nimepotea', 'Mimi ni mgonjwa', 'Daktari', 'Duka la dawa', 'Polisi', 'Dharura', 'Pesa', 'Kadi ya mkopo', 'Pesa taslimu', 'Bei', 'Nafuu', 'Ghali', 'Moja zaidi', 'Inatosha', 'Kifungua kinywa', 'Chakula cha mchana', 'Chakula cha jioni', 'Kahawa', 'Chai', 'Maziwa', 'Mkate', 'Kuku', 'Samaki', 'Mla mboga', 'Moto', 'Baridi', 'Tamu', 'Maji, tafadhali',
    ],
  },
  is: {
    name: 'Icelandic', country: 'Iceland', title: 'Icelandic for travel',
    words: [
      'Vinsamlegast', 'Takk', 'Halló', 'Útgönguleið', 'Salerni', 'Einn', 'Tveir', 'Þrír', 'Já', 'Nei', 'Afsakið', 'Fyrirgefðu', 'Bless', 'Góðan morgun', 'Góðan dag', 'Gott kvöld', 'Hjálp', 'Hvar?', 'Hvað?', 'Hvenær?', 'Hvað kostar það?', 'Hér', 'Þar', 'Þetta', 'Það', 'Ég', 'Þú', 'Við', 'Vatn', 'Matur', 'Matseðill', 'Reikningurinn', 'Veitingastaður', 'Hótel', 'Herbergi', 'Lykill', 'Bókun', 'Leigubíll', 'Strætó', 'Lest', 'Stöð', 'Flugvöllur', 'Miði', 'Gata', 'Kort', 'Vinstri', 'Hægri', 'Beint áfram', 'Nálægt', 'Langt í burtu', 'Opið', 'Lokað', 'Í dag', 'Á morgun', 'Núna', 'Seinna', 'Ég vil', 'Ég þarf', 'Ég á', 'Ég á ekki', 'Ég skil', 'Ég skil ekki', 'Ég tala', 'Ég tala ekki', 'Ég leita að', 'Ég er á leiðinni til', 'Ég get', 'Ég get ekki', 'Ég veit', 'Ég veit ekki', 'Geturðu hjálpað mér?', 'Talarðu ensku?', 'Ég er týnd/ur', 'Ég er veik/ur', 'Læknir', 'Apótek', 'Lögregla', 'Neyðartilvik', 'Peningar', 'Kreditkort', 'Reiðufé', 'Verð', 'Ódýrt', 'Dýrt', 'Eitt í viðbót', 'Nóg', 'Morgunmatur', 'Hádegismatur', 'Kvöldmatur', 'Kaffi', 'Te', 'Mjólk', 'Brauð', 'Kjúklingur', 'Fiskur', 'Grænmetisréttur', 'Heitt', 'Kalt', 'Ljúffengt', 'Vatn, takk',
    ],
  },
  ga: {
    name: 'Irish', country: 'Ireland', title: 'Irish for travel',
    words: [
      'Le do thoil', 'Go raibh maith agat', 'Dia duit', 'Bealach amach', 'Leithreas', 'A haon', 'A dó', 'A trí', 'Sea', 'Ní hea', 'Gabh mo leithscéal', 'Tá brón orm', 'Slán', 'Maidin mhaith', 'Tráthnóna maith', 'Oíche mhaith', 'Cabhair', 'Cá?', 'Cad?', 'Cathain?', 'Cé mhéad?', 'Anseo', 'Ansiúd', 'Seo', 'Sin', 'Mé', 'Tú', 'Muid', 'Uisce', 'Bia', 'Biachlár', 'An bille', 'Bialann', 'Óstán', 'Seomra', 'Eochair', 'Áirithint', 'Tacsaí', 'Bus', 'Traein', 'Stáisiún', 'Aerfort', 'Ticéad', 'Sráid', 'Léarscáil', 'Ar chlé', 'Ar dheis', 'Díreach ar aghaidh', 'Gar', 'I bhfad', 'Oscailte', 'Dúnta', 'Inniu', 'Amárach', 'Anois', 'Níos déanaí', 'Ba mhaith liom', 'Teastaíonn uaim', 'Tá agam', 'Níl agam', 'Tuigim', 'Ní thuigim', 'Labhraím', 'Ní labhraím', 'Táim ag lorg', 'Táim ag dul go', 'Is féidir liom', 'Ní féidir liom', 'Tá a fhios agam', 'Níl a fhios agam', 'An féidir leat cabhrú liom?', 'An labhraíonn tú Béarla?', 'Táim caillte', 'Tá mé tinn', 'Dochtúir', 'Cógaslann', 'Póilíní', 'Éigeandáil', 'Airgead', 'Cárta creidmheasa', 'Airgead tirim', 'Praghas', 'Saor', 'Daor', 'Ceann eile', 'Go leor', 'Bricfeasta', 'Lón', 'Dinnéar', 'Caife', 'Tae', 'Bainne', 'Arán', 'Sicín', 'Iasc', 'Veigeatóir', 'Te', 'Fuar', 'Blasta', 'Uisce, le do thoil',
    ],
  },
  ms: {
    name: 'Malay', country: 'Malaysia', title: 'Malay for travel',
    words: [
      'Tolong', 'Terima kasih', 'Helo', 'Pintu keluar', 'Tandas', 'Satu', 'Dua', 'Tiga', 'Ya', 'Tidak', 'Maaf', 'Saya minta maaf', 'Selamat tinggal', 'Selamat pagi', 'Selamat tengah hari', 'Selamat malam', 'Tolong', 'Di mana?', 'Apa?', 'Bila?', 'Berapa?', 'Di sini', 'Di sana', 'Ini', 'Itu', 'Saya', 'Anda', 'Kami', 'Air', 'Makanan', 'Menu', 'Bil', 'Restoran', 'Hotel', 'Bilik', 'Kunci', 'Tempahan', 'Teksi', 'Bas', 'Kereta api', 'Stesen', 'Lapangan terbang', 'Tiket', 'Jalan', 'Peta', 'Kiri', 'Kanan', 'Terus', 'Dekat', 'Jauh', 'Buka', 'Tutup', 'Hari ini', 'Esok', 'Sekarang', 'Kemudian', 'Saya mahu', 'Saya perlukan', 'Saya ada', 'Saya tiada', 'Saya faham', 'Saya tidak faham', 'Saya bercakap', 'Saya tidak bercakap', 'Saya sedang mencari', 'Saya hendak pergi ke', 'Saya boleh', 'Saya tidak boleh', 'Saya tahu', 'Saya tidak tahu', 'Bolehkah anda membantu saya?', 'Adakah anda bercakap bahasa Inggeris?', 'Saya sesat', 'Saya sakit', 'Doktor', 'Farmasi', 'Polis', 'Kecemasan', 'Wang', 'Kad kredit', 'Tunai', 'Harga', 'Murah', 'Mahal', 'Satu lagi', 'Cukup', 'Sarapan', 'Makan tengah hari', 'Makan malam', 'Kopi', 'Teh', 'Susu', 'Roti', 'Ayam', 'Ikan', 'Vegetarian', 'Panas', 'Sejuk', 'Sedap', 'Air, tolong',
    ],
  },
  ur: {
    name: 'Urdu', country: 'Pakistan', title: 'Urdu for travel',
    words: [
      'براہ کرم', 'شکریہ', 'ہیلو', 'خروج', 'بیت الخلا', 'ایک', 'دو', 'تین', 'جی ہاں', 'نہیں', 'معاف کیجیے', 'مجھے افسوس ہے', 'خدا حافظ', 'صبح بخیر', 'دوپہر بخیر', 'شام بخیر', 'مدد', 'کہاں؟', 'کیا؟', 'کب؟', 'کتنے کا؟', 'یہاں', 'وہاں', 'یہ', 'وہ', 'میں', 'آپ', 'ہم', 'پانی', 'کھانا', 'مینیو', 'بل', 'ریسٹورنٹ', 'ہوٹل', 'کمرہ', 'چابی', 'بکنگ', 'ٹیکسی', 'بس', 'ٹرین', 'اسٹیشن', 'ہوائی اڈہ', 'ٹکٹ', 'سڑک', 'نقشہ', 'بائیں', 'دائیں', 'سیدھا آگے', 'قریب', 'دور', 'کھلا', 'بند', 'آج', 'کل', 'ابھی', 'بعد میں', 'مجھے چاہیے', 'مجھے ضرورت ہے', 'میرے پاس ہے', 'میرے پاس نہیں ہے', 'میں سمجھتا/سمجھتی ہوں', 'میں نہیں سمجھتا/سمجھتی', 'میں بولتا/بولتی ہوں', 'میں نہیں بولتا/بولتی', 'میں تلاش کر رہا/رہی ہوں', 'میں جا رہا/رہی ہوں', 'میں کر سکتا/سکتی ہوں', 'میں نہیں کر سکتا/سکتی', 'مجھے معلوم ہے', 'مجھے معلوم نہیں', 'کیا آپ میری مدد کر سکتے ہیں؟', 'کیا آپ انگریزی بولتے ہیں؟', 'میں راستہ بھول گیا/گئی ہوں', 'میں بیمار ہوں', 'ڈاکٹر', 'دواخانہ', 'پولیس', 'ہنگامی صورت حال', 'پیسے', 'کریڈٹ کارڈ', 'نقد', 'قیمت', 'سستا', 'مہنگا', 'ایک اور', 'کافی', 'ناشتہ', 'دوپہر کا کھانا', 'رات کا کھانا', 'کافی', 'چائے', 'دودھ', 'روٹی', 'مرغی', 'مچھلی', 'سبزی خور', 'گرم', 'ٹھنڈا', 'مزیدار', 'پانی، براہ کرم',
    ],
  },
  fil: {
    name: 'Filipino', country: 'Philippines', title: 'Filipino for travel',
    words: [
      'Pakiusap', 'Salamat', 'Kamusta', 'Labasan', 'Banyo', 'Isa', 'Dalawa', 'Tatlo', 'Oo', 'Hindi', 'Makikiraan', 'Pasensya na', 'Paalam', 'Magandang umaga', 'Magandang hapon', 'Magandang gabi', 'Tulong', 'Saan?', 'Ano?', 'Kailan?', 'Magkano?', 'Dito', 'Doon', 'Ito', 'Iyan', 'Ako', 'Kayo', 'Kami', 'Tubig', 'Pagkain', 'Menu', 'Bill', 'Restawran', 'Hotel', 'Kuwarto', 'Susi', 'Reserbasyon', 'Taksi', 'Bus', 'Tren', 'Istasyon', 'Paliparan', 'Tiket', 'Kalye', 'Mapa', 'Kaliwa', 'Kanan', 'Diretso', 'Malapit', 'Malayo', 'Bukas', 'Sarado', 'Ngayong araw', 'Bukas', 'Ngayon', 'Mamaya', 'Gusto ko', 'Kailangan ko', 'Mayroon ako', 'Wala ako', 'Naiintindihan ko', 'Hindi ko naiintindihan', 'Nagsasalita ako', 'Hindi ako nagsasalita', 'Hinahanap ko', 'Pupunta ako sa', 'Kaya ko', 'Hindi ko kaya', 'Alam ko', 'Hindi ko alam', 'Matutulungan mo ba ako?', 'Nagsasalita ka ba ng Ingles?', 'Naligaw ako', 'May sakit ako', 'Doktor', 'Botika', 'Pulis', 'Emerhensiya', 'Pera', 'Credit card', 'Cash', 'Presyo', 'Mura', 'Mahal', 'Isa pa', 'Sapat na', 'Almusal', 'Tanghalian', 'Hapunan', 'Kape', 'Tsaa', 'Gatas', 'Tinapay', 'Manok', 'Isda', 'Vegetarian', 'Mainit', 'Malamig', 'Masarap', 'Tubig, pakiusap',
    ],
  },
};

for (const [code, data] of Object.entries(translations)) {
  if (data.words.length !== source.items.length) throw new Error(`${data.name} has ${data.words.length} phrases; expected ${source.items.length}.`);
  const pack = {
    code,
    name: data.name,
    sourceLanguage: 'en',
    slug: `travel-${code}`,
    title: data.title,
    description: '100 useful words and phrases for getting around.',
    items: source.items.map(({ id, english }, index) => ({ id, english, translation: data.words[index] })),
  };
  await writeFile(path.join(packsDir, `${code}.json`), `${JSON.stringify(pack, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${data.name}: ${pack.items.length} phrases`);
}
