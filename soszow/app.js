import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { Line2 } from 'three/addons/Line2.js';
import { LineMaterial } from 'three/addons/LineMaterial.js';
import { LineGeometry } from 'three/addons/LineGeometry.js';

const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------- texts ----------------
const T = {
  pl: { sub: 'Wisła-Malinka · Beskid Śląski', runs: 'Trasy', lifts: 'Wyciągi', svc: 'Usługi', top: 'Szczyt', bottom: 'Dolna stacja', liftA: 'kolej A · 4-os.', piste: 'Trasa',
    diff: { green: 'dla początkujących', blue: 'niebieska', red: 'czerwona', black: 'czarna' }, start: 'start', len: 'długość', drop: 'przewyższenie', maxg: 'maks. nachylenie',
    ride: 'Zjedź trasą', alt: 'wysokość', dist: 'dystans', speed: 'km/h', up: 'w górę', done: 'Zjazd ukończony', from: 'Od startu do mety', finish: 'meta',
    again: 'Jeszcze raz', change: 'Zmień trasę', menu: 'Menu główne', steep: 'najbardziej stromo', liftOf: 'Wyciąg', cap: 'os./h', rise: 'przewyższenie',
    loading: 'Ładuję rzeźbę terenu…', hint: 'Przeciągnij, by obrócić · dwa palce: przybliż', srcBtn: 'Źródła danych',
    src: 'Rzeźba terenu i las: GUGiK, numeryczny model terenu i pokrycia terenu (siatka 1 m). Trasy, wyciągi, budynki, parkingi i usługi: © OpenStreetMap contributors (ODbL). Długości tras, dane wyciągów, oświetlenie i telefony: strona stacji cienkownarty.pl. Przewyższenia i nachylenia tras policzone z modelu terenu. Miejsce kasy orientacyjne (przy dolnej stacji kolei A). Wersja demonstracyjna.',
    capT: 'przepustowość', kinds: { chair: 'Kolej krzesełkowa 4-os.', platter: 'Wyciąg talerzykowy', carpet: 'Taśma dla dzieci', rope: 'Wyciąg zaczepowy' }, liftLen: 'długość', where: 'Cieńków · Wisła',
    endC: 'meta przy wyciągu C', endV: 'meta w dolinie', along: 'wzdłuż wyciągu', litv: { yes: 'oświetlona wieczorem', top: 'oświetlony górny odcinek', no: 'bez oświetlenia' },
    litL: 'oświetlony wieczorem', viaC: 'w połowie podjazd wyciągiem C', towing: 'wyciąg C', rideUp: 'Wjedź na górę', atTop: 'Jesteś na górze', pick: 'Zjedź stąd trasą', liftBack: 'Wjedź wyciągiem',
    reach: 'od dolnej stacji', walk: 'Do kasy', walkU: 'min pieszo',
    poi: {
      kasa: { n: 'Kasa biletowa', k: 'Bilety i karnety', w: 'Przy dolnej stacji kolei A', rows: [['Godziny w sezonie', '8:00–21:00'], ['Jazda wieczorna', '17:00–21:00'], ['Ski info', '801 006 001', '801006001']] },
      pg: { n: 'Parking górny', k: 'Parking · płatny', w: 'Przy wyciągu, obok dolnej stacji kolei A', rows: [['Adres', 'ul. Malinka 8, Wisła'], ['Dojazd', 'droga nr 942 Wisła – Szczyrk']] },
      pd: { n: 'Parking dolny', k: 'Parking · płatny', w: 'Przy drodze nr 942 (ul. Malinka)', rows: [] },
      rent: { n: 'Szkoły i wypożyczalnie', k: 'Sprzęt · nauka jazdy · serwis', w: 'U podnóża stoku, przy trasie 3', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260']] },
      wc: { n: 'Toaleta i GOPR', k: 'WC · ratownicy', w: 'U podnóża, na mecie tras 1, 3, 4 i 5', rows: [['GOPR', '985 · 601 100 300', '601100300'], ['Numer alarmowy', '112', '112']] },
      bistro: { n: 'Bistro Cieńkowskie', k: 'Gastronomia', w: 'U podnóża stoku, obok mety', rows: [] },
      topfood: { n: 'Na szczycie', k: 'Gastronomia', w: 'Przy górnej stacji kolei A, 720 m', rows: [['Karczma', 'Jedlowo'], ['Bar', 'Drzewiónka']] },
      hotel: { n: 'Hotel Ogrodzisko', k: 'Hotel ***', w: 'Przy dolnej stacji kolei A', rows: [] } } },
  ua: { sub: 'Вісла-Малінка · Сілезькі Бескиди', runs: 'Траси', lifts: 'Підйомники', svc: 'Сервіс', top: 'Вершина', bottom: 'Нижня станція', liftA: 'підйомник A · 4-місний', piste: 'Траса',
    diff: { green: 'для початківців', blue: 'синя', red: 'червона', black: 'чорна' }, start: 'старт', len: 'довжина', drop: 'перепад', maxg: 'макс. крутизна',
    ride: 'Проїхати трасою', alt: 'висота', dist: 'відстань', speed: 'км/год', up: 'вгору', done: 'Спуск завершено', from: 'Від старту до фінішу', finish: 'фініш',
    again: 'Ще раз', change: 'Інша траса', menu: 'Головне меню', steep: 'найкрутіше', liftOf: 'Підйомник', cap: 'ос./год', rise: 'перепад',
    loading: 'Завантажую рельєф…', hint: 'Тягни, щоб обертати · двома пальцями: наблизити', srcBtn: 'Джерела даних',
    src: 'Рельєф і ліс: GUGiK, цифрова модель рельєфу та поверхні (сітка 1 м). Траси, підйомники, будинки, паркінги й сервіси: © OpenStreetMap contributors (ODbL). Довжини трас, дані підйомників, освітлення й телефони: сайт станції cienkownarty.pl. Перепад і крутизна трас пораховані з моделі рельєфу. Місце каси орієнтовне (біля нижньої станції A). Демоверсія.',
    capT: 'пропускна здатність', kinds: { chair: 'Крісельний, 4 місця', platter: 'Бугельний (тарілка)', carpet: 'Стрічка для дітей', rope: 'Мотузковий' }, liftLen: 'довжина', where: 'Цєнькув · Вісла',
    endC: 'фініш біля підйомника C', endV: 'фініш у долині', along: 'вздовж підйомника', litv: { yes: 'освітлена ввечері', top: 'освітлена верхня частина', no: 'без освітлення' },
    litL: 'освітлений ввечері', viaC: 'посередині підйом бугелем C', towing: 'підйомник C', rideUp: 'Піднятися нагору', atTop: 'Ви нагорі', pick: 'Спуститися звідси', liftBack: 'Піднятися підйомником',
    reach: 'від нижньої станції', walk: 'До каси', walkU: 'хв пішки',
    poi: {
      kasa: { n: 'Каса', k: 'Квитки й абонементи', w: 'Біля нижньої станції підйомника A', rows: [['Години в сезон', '8:00–21:00'], ['Вечірнє катання', '17:00–21:00'], ['Ski info', '801 006 001', '801006001']] },
      pg: { n: 'Верхній паркінг', k: 'Паркінг · платний', w: 'Біля підйомника, поруч із нижньою станцією A', rows: [['Адреса', 'ul. Malinka 8, Wisła'], ['Доїзд', 'дорога № 942 Вісла – Щирк']] },
      pd: { n: 'Нижній паркінг', k: 'Паркінг · платний', w: 'Біля дороги № 942 (ul. Malinka)', rows: [] },
      rent: { n: 'Школи й прокат', k: 'Спорядження · навчання · сервіс', w: 'Біля підніжжя схилу, поруч із трасою 3', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260']] },
      wc: { n: 'Туалет і GOPR', k: 'WC · рятувальники', w: 'Біля підніжжя, на фініші трас 1, 3, 4 і 5', rows: [['GOPR', '985 · 601 100 300', '601100300'], ['Екстрений номер', '112', '112']] },
      bistro: { n: 'Bistro Cieńkowskie', k: 'Їжа', w: 'Біля підніжжя, поруч із фінішем', rows: [] },
      topfood: { n: 'На вершині', k: 'Їжа', w: 'Біля верхньої станції A, 720 м', rows: [['Корчма', 'Jedlowo'], ['Бар', 'Drzewiónka']] },
      hotel: { n: 'Hotel Ogrodzisko', k: 'Готель ***', w: 'Біля нижньої станції A', rows: [] } } },
  en: { sub: 'Wisła-Malinka · Silesian Beskids', runs: 'Pistes', lifts: 'Lifts', svc: 'Services', top: 'Summit', bottom: 'Base station', liftA: 'lift A · 4-seat', piste: 'Piste',
    diff: { green: 'beginner', blue: 'blue', red: 'red', black: 'black' }, start: 'starts at', len: 'length', drop: 'vertical drop', maxg: 'max gradient',
    ride: 'Ride the slope', alt: 'altitude', dist: 'distance', speed: 'km/h', up: 'climbed', done: 'Run complete', from: 'From the start to the finish', finish: 'finish',
    again: 'Ride again', change: 'Change piste', menu: 'Main menu', steep: 'steepest', liftOf: 'Lift', cap: 'p/h', rise: 'rise',
    loading: 'Loading the terrain…', hint: 'Drag to rotate · two fingers to zoom', srcBtn: 'Data sources',
    src: 'Terrain and forest: GUGiK, digital terrain and surface models (1 m grid). Pistes, lifts, buildings, car parks and services: © OpenStreetMap contributors (ODbL). Piste lengths, lift data, lighting and phone numbers: the station’s site cienkownarty.pl. Piste drop and gradients are computed from the terrain model. Ticket office position is approximate (at the chairlift A base). Demo version.',
    capT: 'capacity', kinds: { chair: '4-seat chairlift', platter: 'Platter lift', carpet: 'Magic carpet', rope: 'Rope tow' }, liftLen: 'length', where: 'Cieńków · Wisła',
    endC: 'finish at lift C', endV: 'finish in the valley', along: 'along lift', litv: { yes: 'floodlit in the evening', top: 'upper part floodlit', no: 'not floodlit' },
    litL: 'floodlit in the evening', viaC: 'lift C mid-way', towing: 'lift C', rideUp: 'Ride up', atTop: 'You are at the top', pick: 'Ski down from here', liftBack: 'Ride lift',
    reach: 'from the base', walk: 'To the tickets', walkU: 'min walk',
    poi: {
      kasa: { n: 'Ticket office', k: 'Tickets and passes', w: 'At the chairlift A base station', rows: [['Season hours', '8:00–21:00'], ['Evening skiing', '17:00–21:00'], ['Ski info', '801 006 001', '801006001']] },
      pg: { n: 'Upper car park', k: 'Parking · paid', w: 'By the lift, next to the chairlift A base', rows: [['Address', 'ul. Malinka 8, Wisła'], ['Access', 'road 942 Wisła – Szczyrk']] },
      pd: { n: 'Lower car park', k: 'Parking · paid', w: 'By road 942 (ul. Malinka)', rows: [] },
      rent: { n: 'Ski schools & rental', k: 'Gear · lessons · service', w: 'At the bottom of the slope, by piste 3', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260']] },
      wc: { n: 'Toilets & mountain rescue', k: 'WC · GOPR', w: 'At the bottom, where pistes 1, 3, 4 and 5 finish', rows: [['GOPR', '985 · 601 100 300', '601100300'], ['Emergency', '112', '112']] },
      bistro: { n: 'Bistro Cieńkowskie', k: 'Food', w: 'At the bottom of the slope, by the finish', rows: [] },
      topfood: { n: 'At the summit', k: 'Food', w: 'By the chairlift A top station, 720 m', rows: [['Inn', 'Jedlowo'], ['Bar', 'Drzewiónka']] },
      hotel: { n: 'Hotel Ogrodzisko', k: 'Hotel ***', w: 'By the chairlift A base station', rows: [] } } },
};
// v3 texts: status of the day, beginner mode, route, location, sharing, view menu, prices, cameras
const T2 = {
  pl: { easy: 'Dla początkujących', easyS: 'tylko łatwe trasy i wyciągi do nich', how: 'Jak dotrzeć', howT: 'Droga na trasę', fromQ: 'Skąd', walkS: 'pieszo', total: 'z parkingu na start trasy',
    rideAll: 'Przejedź całą drogę', stPark: '→ kasa', stKasa: 'Kasa → wyciąg', stStart: 'Start trasy', stGlide: 'Krótki dojazd do startu',
    share: 'Udostępnij', copied: 'Link skopiowany', copyAsk: 'Skopiuj link:',
    wTitle: 'Warunki', asOf: 'stan na', openToday: 'Dziś otwarte', closedToday: 'Dziś nieczynne', days: ['Dziś', 'Jutro', 'Pojutrze'], closedD: 'nieczynne',
    pOpen: 'otwarta', pClosed: 'zamknięta', lOpen: 'czynny', lClosed: 'nieczynny', summit: 'Szczyt', base: 'Dół', wind: 'wiatr', gust: 'porywy', snowM: 'pokrywa (model)', fall: 'opad',
    sampleB: 'Pokaż przykładowy dzień w sezonie', realB: 'Wróć do dzisiejszego stanu', sampleL: 'Przykład: tak wygląda dzień w sezonie',
    stNote: 'Stan tras i godziny otwarcia: strona stacji cienkownarty.pl. Pogoda: prognoza Open-Meteo dla wysokości stacji (model, nie pomiar na stoku).',
    stOff: 'Stacja dziś nieczynna', camsB: 'Kamery na żywo', runsT: 'Trasy', liftsT: 'Wyciągi',
    wx: { clear: 'pogodnie', part: 'częściowe zachmurzenie', cloud: 'pochmurno', fog: 'mgła', drizzle: 'mżawka', rain: 'deszcz', snow: 'śnieg', storm: 'burza' },
    me: 'Gdzie jestem?', meNo: 'W tym podglądzie przeglądarka nie udostępnia lokalizacji. Na stronie stacji ten przycisk pokaże Cię na mapie, gdy jesteś na stoku.', meDemo: 'Pokaż przykład',
    meFar: 'Jesteś {d} km od stacji. Na stoku pokażę Cię na mapie.', meHere: 'Jesteś tutaj', meWait: 'Szukam Cię…', meDen: 'Bez zgody na lokalizację nie pokażę Cię na mapie.', meDemoL: 'przykład',
    onP: 'na trasie', alt2: 'n.p.m.', toKasa: 'do kasy', compass: 'Północ u góry', home: 'Widok ogólny', view: 'Widok', full: 'Pełny ekran', fullX: 'Zamknij pełny ekran',
    moodT: 'Pora dnia', mood: { day: 'Dzień', eve: 'Wieczór', night: 'Noc' }, snowing: 'Pada śnieg', nightL: 'Wieczorem świecą trasy 1, 3, 6, 7, 8 i góra tras 2 i 4',
    priceT: 'Karnety · cennik 2025/2026', normal: 'normalny', reduced: 'ulgowy', buy: 'Kup karnet online',
    prices: [['2 godziny', 105, 90], ['3 godziny', 115, 95], ['4 godziny', 120, 100], ['6 godzin', 135, 110], ['Wieczorny 17–21', 105, 90], ['Cały dzień 8–21', 170, 145], ['1 wjazd koleją A', 22, 0], ['Kolej A, turystycznie w górę', 35, 0]],
    priceNote: 'Ulgowy: dzieci 4–12 lat i seniorzy 65+. Dzieci do 4 lat gratis z opiekunem. Kaucja za kartę 10 zł. Cennik na nowy sezon stacja poda na swojej stronie.',
    camOpen: 'Otwórz podgląd na żywo',
    src: 'Rzeźba terenu i las: GUGiK, numeryczny model terenu i pokrycia terenu (siatka 1 m). Trasy, wyciągi, budynki, parkingi i usługi: © OpenStreetMap contributors (ODbL). Długości tras, wyciągi, oświetlenie, telefony, cennik, kamery i stan tras: strona stacji cienkownarty.pl. Pogoda: Open-Meteo (model dla wysokości stacji). Przewyższenia i nachylenia policzone z modelu terenu. Miejsca kasy i kamer orientacyjne. Wersja demonstracyjna.',
    poi2: {
      rent: { n: 'Szkoły i wypożyczalnie', k: 'Sprzęt · nauka jazdy · serwis', w: 'U podnóża stoku', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260'], ['Ski Carv', '512 459 313', '512459313'], ['Element', '660 776 228', '660776228'], ['Sport Rent', '602 515 954', '602515954'], ['Malinka Ski', '530 655 655', '530655655']] },
      peron: { n: 'Cafe Peron', k: 'Kawiarnia z tarasem', w: 'W budynku GOPR (dawny wyciąg), taras z widokiem na stok', rows: [] },
      cam1: { n: 'Kamera: górna stacja', k: 'Kamera na żywo', w: 'Panorama z rejonu górnej stacji kolei A', rows: [] },
      cam2: { n: 'Kamera: trasa 1', k: 'Kamera na żywo', w: 'Panorama trasy nr 1', rows: [] },
      cam3: { n: 'Kamera: dolna stacja', k: 'Kamera na żywo', w: 'Rejon dolnej stacji', rows: [] },
      cam4: { n: 'Kamera: strefa dla dzieci', k: 'Kamera na żywo', w: 'Ośla łączka i taśmy dla dzieci', rows: [] } } },
  ua: { easy: 'Для початківців', easyS: 'лише легкі траси й підйомники до них', how: 'Як дістатися', howT: 'Дорога на трасу', fromQ: 'Звідки', walkS: 'пішки', total: 'від паркінгу до старту траси',
    rideAll: 'Проїхати весь шлях', stPark: '→ каса', stKasa: 'Каса → підйомник', stStart: 'Старт траси', stGlide: 'Короткий під’їзд до старту',
    share: 'Поділитися', copied: 'Посилання скопійовано', copyAsk: 'Скопіюйте посилання:',
    wTitle: 'Умови', asOf: 'станом на', openToday: 'Сьогодні працює', closedToday: 'Сьогодні зачинено', days: ['Сьогодні', 'Завтра', 'Післязавтра'], closedD: 'зачинено',
    pOpen: 'відкрита', pClosed: 'закрита', lOpen: 'працює', lClosed: 'не працює', summit: 'Вершина', base: 'Низ', wind: 'вітер', gust: 'пориви', snowM: 'сніг (модель)', fall: 'опади',
    sampleB: 'Показати звичайний день у сезон', realB: 'Повернутися до сьогоднішнього стану', sampleL: 'Приклад: так виглядає день у сезон',
    stNote: 'Стан трас і години роботи: сайт станції cienkownarty.pl. Погода: прогноз Open-Meteo для висоти станції (модель, не вимірювання на схилі).',
    stOff: 'Станція сьогодні зачинена', camsB: 'Камери наживо', runsT: 'Траси', liftsT: 'Підйомники',
    wx: { clear: 'ясно', part: 'мінлива хмарність', cloud: 'хмарно', fog: 'туман', drizzle: 'мряка', rain: 'дощ', snow: 'сніг', storm: 'гроза' },
    me: 'Де я?', meNo: 'У цьому перегляді браузер не дає доступу до геолокації. На сайті станції ця кнопка покаже вас на карті, коли ви на схилі.', meDemo: 'Показати приклад',
    meFar: 'Ви за {d} км від станції. На схилі покажу вас на карті.', meHere: 'Ви тут', meWait: 'Шукаю вас…', meDen: 'Без дозволу на геолокацію не покажу вас на карті.', meDemoL: 'приклад',
    onP: 'на трасі', alt2: 'н. р. м.', toKasa: 'до каси', compass: 'Північ угорі', home: 'Загальний вигляд', view: 'Вигляд', full: 'Повний екран', fullX: 'Вийти з повного екрана',
    moodT: 'Пора доби', mood: { day: 'День', eve: 'Вечір', night: 'Ніч' }, snowing: 'Падає сніг', nightL: 'Увечері світяться траси 1, 3, 6, 7, 8 і верх трас 2 і 4',
    priceT: 'Абонементи · ціни 2025/2026', normal: 'звичайний', reduced: 'пільговий', buy: 'Купити абонемент онлайн',
    prices: [['2 години', 105, 90], ['3 години', 115, 95], ['4 години', 120, 100], ['6 годин', 135, 110], ['Вечірній 17–21', 105, 90], ['Весь день 8–21', 170, 145], ['1 підйом підйомником A', 22, 0], ['Підйомник A для туристів, вгору', 35, 0]],
    priceNote: 'Пільговий: діти 4–12 років і люди 65+. Діти до 4 років безкоштовно з дорослим. Застава за картку 10 zł. Ціни на новий сезон станція опублікує на своєму сайті.',
    camOpen: 'Відкрити трансляцію',
    src: 'Рельєф і ліс: GUGiK, цифрова модель рельєфу та поверхні (сітка 1 м). Траси, підйомники, будинки, паркінги й сервіси: © OpenStreetMap contributors (ODbL). Довжини трас, підйомники, освітлення, телефони, ціни, камери й стан трас: сайт станції cienkownarty.pl. Погода: Open-Meteo (модель для висоти станції). Перепад і крутизна пораховані з моделі рельєфу. Місця каси й камер орієнтовні. Демоверсія.',
    poi2: {
      rent: { n: 'Школи й прокат', k: 'Спорядження · навчання · сервіс', w: 'Біля підніжжя схилу', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260'], ['Ski Carv', '512 459 313', '512459313'], ['Element', '660 776 228', '660776228'], ['Sport Rent', '602 515 954', '602515954'], ['Malinka Ski', '530 655 655', '530655655']] },
      peron: { n: 'Cafe Peron', k: 'Кав’ярня з терасою', w: 'У будівлі GOPR (колишній підйомник), тераса з видом на схил', rows: [] },
      cam1: { n: 'Камера: верхня станція', k: 'Камера наживо', w: 'Панорама біля верхньої станції A', rows: [] },
      cam2: { n: 'Камера: траса 1', k: 'Камера наживо', w: 'Панорама траси № 1', rows: [] },
      cam3: { n: 'Камера: нижня станція', k: 'Камера наживо', w: 'Біля нижньої станції', rows: [] },
      cam4: { n: 'Камера: дитяча зона', k: 'Камера наживо', w: 'Навчальний схил і стрічки для дітей', rows: [] } } },
  en: { easy: 'Beginner mode', easyS: 'easy pistes and the lifts to them only', how: 'How to get there', howT: 'Getting to piste', fromQ: 'From', walkS: 'walk', total: 'from the car park to the start',
    rideAll: 'Ride the whole way', stPark: '→ tickets', stKasa: 'Tickets → lift', stStart: 'Start of piste', stGlide: 'Short glide to the start',
    share: 'Share', copied: 'Link copied', copyAsk: 'Copy the link:',
    wTitle: 'Conditions', asOf: 'as of', openToday: 'Open today', closedToday: 'Closed today', days: ['Today', 'Tomorrow', 'Day after'], closedD: 'closed',
    pOpen: 'open', pClosed: 'closed', lOpen: 'running', lClosed: 'closed', summit: 'Summit', base: 'Base', wind: 'wind', gust: 'gusts', snowM: 'snow (model)', fall: 'snowfall',
    sampleB: 'Show a typical season day', realB: 'Back to today', sampleL: 'Example: a typical day in season',
    stNote: 'Piste status and opening hours: the station’s site cienkownarty.pl. Weather: Open-Meteo forecast for the station’s altitude (a model, not a measurement on the slope).',
    stOff: 'Station closed today', camsB: 'Live cameras', runsT: 'Pistes', liftsT: 'Lifts',
    wx: { clear: 'clear', part: 'partly cloudy', cloud: 'cloudy', fog: 'fog', drizzle: 'drizzle', rain: 'rain', snow: 'snow', storm: 'thunderstorm' },
    me: 'Where am I?', meNo: 'This preview has no access to your location. On the station’s site this button shows you on the map when you are on the slope.', meDemo: 'Show an example',
    meFar: 'You are {d} km from the station. On the slope I will show you on the map.', meHere: 'You are here', meWait: 'Finding you…', meDen: 'Without location permission I cannot show you on the map.', meDemoL: 'example',
    onP: 'on piste', alt2: 'a.s.l.', toKasa: 'to tickets', compass: 'North up', home: 'Overview', view: 'View', full: 'Full screen', fullX: 'Exit full screen',
    moodT: 'Time of day', mood: { day: 'Day', eve: 'Evening', night: 'Night' }, snowing: 'Snowfall', nightL: 'In the evening pistes 1, 3, 6, 7, 8 and the top of 2 and 4 are floodlit',
    priceT: 'Passes · prices 2025/2026', normal: 'adult', reduced: 'reduced', buy: 'Buy a pass online',
    prices: [['2 hours', 105, 90], ['3 hours', 115, 95], ['4 hours', 120, 100], ['6 hours', 135, 110], ['Evening 17–21', 105, 90], ['Full day 8–21', 170, 145], ['1 ride on lift A', 22, 0], ['Lift A, sightseeing up', 35, 0]],
    priceNote: 'Reduced: children 4–12 and seniors 65+. Children under 4 free with an adult. Card deposit 10 zł. The station will publish new-season prices on its site.',
    camOpen: 'Open the live view',
    src: 'Terrain and forest: GUGiK, digital terrain and surface models (1 m grid). Pistes, lifts, buildings, car parks and services: © OpenStreetMap contributors (ODbL). Piste lengths, lifts, lighting, phone numbers, prices, cameras and piste status: the station’s site cienkownarty.pl. Weather: Open-Meteo (model for the station’s altitude). Drop and gradients computed from the terrain model. Ticket office and camera positions are approximate. Demo version.',
    poi2: {
      rent: { n: 'Ski schools & rental', k: 'Gear · lessons · service', w: 'At the bottom of the slope', rows: [['Skizy', '504 285 599', '504285599'], ['Cienkowski', '731 690 395', '731690395'], ['BC Cross', '502 686 260', '502686260'], ['Ski Carv', '512 459 313', '512459313'], ['Element', '660 776 228', '660776228'], ['Sport Rent', '602 515 954', '602515954'], ['Malinka Ski', '530 655 655', '530655655']] },
      peron: { n: 'Cafe Peron', k: 'Café with a terrace', w: 'In the GOPR building (the old lift), terrace facing the slope', rows: [] },
      cam1: { n: 'Camera: top station', k: 'Live camera', w: 'Panorama near the chairlift A top station', rows: [] },
      cam2: { n: 'Camera: piste 1', k: 'Live camera', w: 'Panorama of piste 1', rows: [] },
      cam3: { n: 'Camera: base station', k: 'Live camera', w: 'Around the base station', rows: [] },
      cam4: { n: 'Camera: kids’ area', k: 'Live camera', w: 'Nursery slope and carpets', rows: [] } } },
};
for (const l in T2) { const { poi2, ...rest } = T2[l]; Object.assign(T[l], rest); Object.assign(T[l].poi, poi2); }
let lang = 'pl';
try { lang = localStorage.getItem('c3d-lang') || 'pl'; } catch (e) {}
if (!T[lang]) lang = 'pl';
const t = k => T[lang][k];
const fmt = n => Math.round(n).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'ua' ? 'uk-UA' : 'pl-PL');
const COL = { green: { d: '#13963f', l: '#3fbf6f' }, blue: { d: '#1749c9', l: '#4f86f0' }, red: { d: '#b80f1d', l: '#e6505c' }, black: { d: '#15171b', l: '#5b6068' } };
const ICON = {
  ticket: { c: '#0e7c66', s: '<path d="M3 6h14v2.3a1.7 1.7 0 000 3.4V14H3v-2.3a1.7 1.7 0 000-3.4z" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M12.2 6.6v6.8" stroke="#fff" stroke-width="1.4" stroke-dasharray="1.5 1.5"/>' },
  parking: { c: '#1d5fe0', s: '<path d="M7 15.5V4.5h3.6a3.2 3.2 0 010 6.4H7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' },
  rental: { c: '#6d3fd6', s: '<path d="M4.5 15L14 4.5M8 16.2L16.5 6.4" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><path d="M5.5 11.5l2.6 2.4M9.4 12.9l2.4 2" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>' },
  wc: { c: '#c8323c', s: '<path d="M10 4.3v11.4M4.3 10h11.4" stroke="#fff" stroke-width="3.2"/>' },
  food: { c: '#d9680f', s: '<path d="M7 3.6v5M5.3 3.6v3.6a1.7 1.7 0 003.4 0V3.6M7 8.8v7.6M13.6 16.4V3.6c-1.8.9-2.6 2.9-2.6 5.2v2.6h2.6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  hotel: { c: '#55606e', s: '<path d="M6 15.5V4.5M14 15.5V4.5M6 10h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' },
  camera: { c: '#26313f', s: '<rect x="2.8" y="6" width="10.4" height="8.2" rx="1.8" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M13.2 9l4-2.3v6.8l-4-2.3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6" cy="9" r="1" fill="#ff5a5f"/>' },
};
const icon = kind => `<svg viewBox="0 0 20 20">${ICON[kind].s}</svg>`;
$('#lp').textContent = t('loading');

// ---------------- loading with real progress ----------------
// data folder: <meta name="c3d-data"> on a station's own page, ?st=<id> while developing several stations, else data/
const DATA = (() => {
  const m = document.querySelector('meta[name="c3d-data"]'); if (m) return m.content;
  let s = null; try { s = new URLSearchParams(location.search).get('st'); } catch (e) {}
  return s && /^[a-z0-9-]+$/.test(s) ? 'data/' + s + '/' : 'data/';
})();
const FILES = [['station.json', 'json', 4e3, true], ['map.json', 'json', 175e3], ['core_h.png', 'u16', 175e3], ['outer_h.png', 'u16', 174e3], ['trees.png', 'u16', 186e3],
  ['core_albedo.webp', 'img', 749e3], ['core_normal.webp', 'img', 418e3], ['core_shadow.webp', 'img', 364e3], ['outer_albedo.webp', 'img', 351e3], ['status.json', 'json', 3e3]];
// heights and trees travel as lossless PNG: R = high byte, G = low byte (Terrain-RGB style)
async function decodeU16(blob) {
  let src;
  try { src = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
  catch (e) { src = new Image(); src.src = URL.createObjectURL(blob); await src.decode(); }
  const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height).data, out = new Uint16Array(cv.width * cv.height);
  for (let i = 0; i < out.length; i++) out[i] = (d[i * 4] << 8) | d[i * 4 + 1];
  return out;
}
async function loadAll() {
  const total = FILES.reduce((a, f) => a + f[2], 0); let got = 0; const res = {};
  const bar = $('#load .bar i');
  await Promise.all(FILES.map(async ([name, type, , optional]) => {
    const r = await fetch(DATA + name);
    if (!r.ok) { if (optional) return; throw new Error(name + ' ' + r.status); }
    const rd = r.body.getReader(); const chunks = [];
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      chunks.push(value); got += value.length;
      bar.style.width = Math.min(99, got / total * 100).toFixed(1) + '%';
      $('#lp').textContent = t('loading') + ' ' + (got / 1048576).toFixed(1).replace('.', lang === 'en' ? '.' : ',') + ' MB';
    }
    const blob = new Blob(chunks, type === 'img' ? { type: 'image/webp' } : {});
    if (type === 'json') res[name] = JSON.parse(await blob.text());
    else if (type === 'u16') res[name] = await decodeU16(new Blob(chunks, { type: 'image/png' }));
    else { const img = new Image(); img.src = URL.createObjectURL(blob); await img.decode(); res[name] = img; }
  }));
  return res;
}

const res = await loadAll().catch(e => { $('#lp').textContent = 'Błąd ładowania: ' + e.message; throw e; });
const MAP = res['map.json'];
const STATUS = res['status.json'] || null;
// the station's own texts, names and links (data/<station>/station.json); without it the Cieńków texts above stay
const SD = res['station.json'] || null;
if (SD) {
  for (const l in SD.i18n || {}) if (T[l]) { const { poi, ...rest } = SD.i18n[l]; Object.assign(T[l], rest); if (poi) T[l].poi = poi; }
  if (SD.title) document.title = SD.title;
  if (SD.name) { document.querySelectorAll('[data-st="name"]').forEach(e => e.textContent = SD.name); $('#c').setAttribute('aria-label', 'Mapa 3D: ' + SD.name); }
}
const LINK = Object.assign({ skipass: 'https://cienkow.e-skipass.pl/', cams: 'https://cienkownarty.pl/zima/kamery-on-line,3.html' }, SD && SD.links);
$('#wcams').href = LINK.cams;
const diffName = p => (SD && SD.diffName && SD.diffName[p.id] && SD.diffName[p.id][lang]) || t('diff')[p.diff];

// ---------------- renderer, scene, camera ----------------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
// quality steps: the page lowers the pixel ratio by itself if a phone cannot keep up
const DPR_MAX = Math.min(devicePixelRatio || 1, 2);
const DPR_LEVELS = [DPR_MAX, 1.6, 1.35, 1.1].filter((v, i, a) => v <= DPR_MAX && a.indexOf(v) === i);
let dprLvl = 0;
renderer.setPixelRatio(DPR_LEVELS[0]);
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene();
const HAZE = new THREE.Color('#dbe4ec');
scene.fog = new THREE.FogExp2(HAZE, 0.000105);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 2, 60000);

const az = THREE.MathUtils.degToRad(MAP.sun.az), el = THREE.MathUtils.degToRad(MAP.sun.el);
const sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
const sun = new THREE.DirectionalLight(0xfff0dc, 2.35); sun.position.copy(sunDir).multiplyScalar(5000); scene.add(sun);
// cool sky light: snow in the shade turns blue, as it does outside
const hemi = new THREE.HemisphereLight(0xb9d1f2, 0x8a96aa, 1.28); scene.add(hemi);

// sky dome (sun by day, moon and stars at night)
const skySun = sunDir.clone();
const skyU = { top: { value: new THREE.Color('#4f86cf') }, hor: { value: HAZE.clone() }, sun: { value: skySun }, sunC: { value: new THREE.Color(1, 0.92, 0.78) }, disc: { value: 3 }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: skyU,
  vertexShader: 'varying vec3 vd; void main(){ vd=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: `uniform vec3 top,hor,sun,sunC; uniform float disc,stars; varying vec3 vd;
  void main(){ vec3 d=normalize(vd); float t=clamp(d.y,0.,1.); vec3 c=mix(hor,top,pow(t,.42));
    float s=max(dot(d,sun),0.); c+=sunC*(pow(s,900.)*disc+pow(s,10.)*.12);
    if (stars > 0.) { vec3 g=d*420., q=floor(g); float h=fract(sin(dot(q,vec3(12.9898,78.233,45.164)))*43758.5453);
      c+=vec3(.9,.93,1.)*step(.9975,h)*smoothstep(.42,.05,length(fract(g)-.5))*smoothstep(.03,.3,d.y)*stars*(.45+.55*fract(h*91.7)); }
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
}));
sky.renderOrder = -1; scene.add(sky);

// ---------------- terrain ----------------
function tex(img, srgb) {
  const x = new THREE.Texture(img); x.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  x.anisotropy = aniso; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.needsUpdate = true; return x;
}
const C = MAP.core, H = C.half, G = C.grid, STEP = 2 * H / (G - 1);
const hc = Float32Array.from(res['core_h.png'], v => v / 10);
function hCore(x, z) {
  let fx = (x + H) / STEP, fz = (z + H) / STEP;
  fx = Math.min(Math.max(fx, 0), G - 1.0001); fz = Math.min(Math.max(fz, 0), G - 1.0001);
  const i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * G + i;
  return hc[k] * (1 - a) * (1 - b) + hc[k + 1] * a * (1 - b) + hc[k + G] * (1 - a) * b + hc[k + G + 1] * a * b;
}
function gridGeo(n, half, h, skirt) {
  const step = 2 * half / (n - 1), extra = skirt ? 4 * n : 0;
  const pos = new Float32Array((n * n + extra) * 3), uv = new Float32Array((n * n + extra) * 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, x = -half + i * step, z = -half + j * step;
    pos[k * 3] = x; pos[k * 3 + 1] = h[k]; pos[k * 3 + 2] = z;
    uv[k * 2] = i / (n - 1); uv[k * 2 + 1] = 1 - j / (n - 1);
  }
  const idx = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  if (skirt) { // vertical curtain along the edges hides the seam with the outer ring
    const edges = [[...Array(n).keys()].map(i => i), [...Array(n).keys()].map(i => (n - 1) * n + i).reverse(),
      [...Array(n).keys()].map(j => j * n).reverse(), [...Array(n).keys()].map(j => j * n + n - 1)];
    let base = n * n;
    for (const e of edges) {
      for (let q = 0; q < n; q++) {
        const s = e[q], k = base + q;
        pos[k * 3] = pos[s * 3]; pos[k * 3 + 1] = pos[s * 3 + 1] - 60; pos[k * 3 + 2] = pos[s * 3 + 2];
        uv[k * 2] = uv[s * 2]; uv[k * 2 + 1] = uv[s * 2 + 1];
      }
      for (let q = 0; q < n - 1; q++) { const a = e[q], b = e[q + 1], c = base + q, d = base + q + 1; idx.push(a, b, c, b, d, c, a, c, b, b, c, d); }
      base += n;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
// fine snow grain so the surface is not blurry at eye height
const DN = 128, dd = new Uint8Array(DN * DN);
{ const r = new Float32Array(DN * DN).map(() => Math.random());
  for (let y = 0; y < DN; y++) for (let x = 0; x < DN; x++) {
    let s = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) s += r[((y + v + DN) % DN) * DN + (x + u + DN) % DN];
    dd[y * DN + x] = Math.round(s / 9 * 255);
  } }
const detail = new THREE.DataTexture(dd, DN, DN, THREE.RedFormat); detail.wrapS = detail.wrapT = THREE.RepeatWrapping;
detail.magFilter = THREE.LinearFilter; detail.minFilter = THREE.LinearMipmapLinearFilter; detail.generateMipmaps = true; detail.needsUpdate = true;

const shadowTex = tex(res['core_shadow.webp'], false);
const GLIT = { value: 1 };   // sun glitter on the snow: off at night
const coreMat = new THREE.MeshStandardMaterial({ map: tex(res['core_albedo.webp'], true), normalMap: tex(res['core_normal.webp'], false),
  normalMapType: THREE.ObjectSpaceNormalMap, roughness: 0.8, metalness: 0 });
coreMat.onBeforeCompile = sh => {
  sh.uniforms.shadowTex = { value: shadowTex }; sh.uniforms.detailTex = { value: detail }; sh.uniforms.sunD = { value: sunDir }; sh.uniforms.uGl = GLIT;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
    .replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D shadowTex; uniform sampler2D detailTex; uniform vec3 sunD; uniform float uGl; varying vec3 vW;')
    .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 0.95 + 0.08*texture2D(detailTex, vMapUv*420.).r + 0.04*texture2D(detailTex, vMapUv*61.).r;')
    .replace('#include <aomap_fragment>', 'float sh_=texture2D(shadowTex,vMapUv).r; reflectedLight.directDiffuse*=sh_; reflectedLight.directSpecular*=sh_;\n#include <aomap_fragment>')
    // snow glitter: a few ice crystals catch the sun close to the viewer and twinkle as the view moves
    .replace('#include <opaque_fragment>', `{ float dC = distance(vW, cameraPosition);
      if (dC < 70.0 && uGl > 0.01) {
        vec3 V = normalize(cameraPosition - vW);
        vec2 q = vW.xz * 7.0, cell = mod(floor(q), 2048.0) + floor(V.xz * 24.0) * 131.0;
        vec3 p3 = fract(vec3(cell.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); float hh = fract((p3.x + p3.y) * p3.z);
        float dotm = smoothstep(0.2, 0.06, length(fract(q) - 0.5));
        float lit = sh_ * step(0.86, diffuseColor.r) * smoothstep(70.0, 12.0, dC) * uGl;
        outgoingLight += vec3(1.2, 1.16, 1.08) * step(0.994, hh) * dotm * lit;
      } }
      #include <opaque_fragment>`);
};
const core = new THREE.Mesh(gridGeo(G, H, hc, true), coreMat); scene.add(core);
const OG = MAP.outer.grid, OH = MAP.outer.half;
const ho = Float32Array.from(res['outer_h.png'], v => v / 10);
const outer = new THREE.Mesh(gridGeo(OG, OH, ho, false), new THREE.MeshStandardMaterial({ map: tex(res['outer_albedo.webp'], true), roughness: 0.9 }));
scene.add(outer);

// ---------------- groomed pistes: corduroy strips laid on the snow ----------------
{
  const pos = [], uv = [], edge = [], idx = []; const K = 9;
  for (const p of MAP.pistes) for (const r of p.ribbons) {
    const n = r.length, base = pos.length / 3; let dist = 0;
    for (let i = 0; i < n; i++) {
      const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      if (i) dist += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
      const w = r[i][2] * 0.5;
      for (let k = 0; k < K; k++) {
        const s = -1 + 2 * k / (K - 1), x = r[i][0] - tz * s * w, z = r[i][1] + tx * s * w;
        pos.push(x, hCore(x, z) + 0.1, z); uv.push(s * w / 5.5, dist / 14);
        const ae = Math.abs(s); edge.push(ae < 0.55 ? 1 : Math.max(0, 1 - (ae - 0.55) / 0.45) ** 1.5);
      }
      if (i < n - 1) for (let k = 0; k < K - 1; k++) { const q = base + i * K + k; idx.push(q, q + 1, q + K, q + 1, q + K + 1, q + K); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    // corduroy drawn in the shader: ~17 cm ridges fade out by their own on-screen size (no shimmer), groomer seams every 5.5 m stay as thin lines
    vertexShader: 'attribute float edge; varying vec2 vUv; varying float vE, vD; void main(){ vUv=uv; vE=edge; vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `varying vec2 vUv; varying float vE, vD;
      void main(){
        float ph = vUv.x * 32.0, fw = fwidth(ph);
        float rid = 0.5 + 0.5 * cos(6.2831853 * ph);
        float aR = 0.085 * (1.0 - smoothstep(0.16, 0.42, fw)) * (1.0 - smoothstep(12.0, 45.0, vD));
        float f = fract(vUv.x), e = min(f, 1.0 - f) * 5.5, fwE = fwidth(vUv.x) * 5.5;
        float seam = 0.045 * (1.0 - smoothstep(0.0, 0.14 + fwE, e)) * (1.0 - smoothstep(350.0, 1600.0, vD));
        float wv = 0.014 * (0.5 + 0.5 * sin(vUv.y * 18.85 + 1.3)) * (1.0 - smoothstep(500.0, 1800.0, vD));
        float m = mix(1.0, (1.0 - aR * rid * rid) * (1.0 - seam) * (1.0 - wv), vE);
        gl_FragColor = vec4(mix(vec3(1.0), vec3(0.988, 0.994, 1.0), vE) * m, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    // where two pistes overlap, only the first one is drawn: two crossing corduroys made a waffle pattern
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
  });
  const ribbons = new THREE.Mesh(g, m); ribbons.renderOrder = 1; scene.add(ribbons);
}

// ---------------- floodlights on the lit pistes: poles by day; lamps and pools of light in the evening ----------------
const NIGHT = { value: 0 }, PXS = { value: 800 }, NIGHTOBJ = [];   // 0 day … 1 night; on-screen pixels of 1 m at 1 m distance
function glowMat(size, col, minPx, win) {   // a soft light that keeps a minimum size far away, so a lit piste reads as a string of lamps
  return new THREE.ShaderMaterial({ uniforms: { uN: NIGHT, uPx: PXS, uC: { value: new THREE.Color(col) } },
    vertexShader: `uniform float uPx; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uPx*${size.toFixed(2)}/-mv.z, ${minPx.toFixed(1)}, 64.); }`,
    fragmentShader: win   // a warm window pane with a faint halo
      ? 'uniform float uN; uniform vec3 uC; void main(){ vec2 c=abs(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.34,.46,max(c.x*.8,c.y)))+exp(-dot(c,c)*4.)*.25; gl_FragColor=vec4(uC*a*uN,1.); }'
      : 'uniform float uN; uniform vec3 uC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=exp(-r*r*7.)*.45+smoothstep(.34,.0,r); gl_FragColor=vec4(uC*a*uN,1.); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}
const lamps = [];
{
  // "top" means only the upper half of the run is floodlit (as the station describes pistes 2 and 4)
  const litAt = (p, x, z) => p.lit === 'yes' || (p.lit === 'top' && hCore(x, z) > p.bottom + 0.5 * (p.top - p.bottom));
  for (const p of MAP.pistes) {
    if (p.lit === 'no') continue;
    for (const r of p.ribbons) {
      let acc = 30, side = 1;
      for (let i = 1; i < r.length; i++) {
        acc += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); if (acc < 40) continue; acc = 0;
        const a = r[i - 1], b = r[Math.min(r.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const off = r[i][2] * 0.5 + 2.5, x = r[i][0] - tz * off * side, z = r[i][1] + tx * off * side; side = -side;
        if (!litAt(p, r[i][0], r[i][1]) || lamps.some(q => (q[0] - x) ** 2 + (q[2] - z) ** 2 < 400)) continue;
        lamps.push([x, hCore(x, z), z]);
      }
    }
  }
  const parts = [], pole = new THREE.Color('#3b4048');
  for (const q of lamps) {
    parts.push(paint(new THREE.CylinderGeometry(0.08, 0.13, 10, 5, 1, true).translate(q[0], q[1] + 5, q[2]).toNonIndexed(), (x, y, z, ny, v) => v.copy(pole)));
    parts.push(paint(new THREE.BoxGeometry(0.9, 0.3, 0.45).translate(q[0], q[1] + 10.1, q[2]).toNonIndexed(), (x, y, z, ny, v) => v.copy(pole)));
  }
  if (parts.length) scene.add(new THREE.Mesh(mergeColored(parts), new THREE.MeshLambertMaterial({ vertexColors: true })));
  // pools of warm light on the snow: a strip a little wider than the piste, brightest under each lamp
  const pos = [], lv = [], idx = [], K = 7;
  for (const p of MAP.pistes) {
    if (p.lit === 'no') continue;
    for (const r of p.ribbons) {
      const n = r.length, base = pos.length / 3;
      for (let i = 0; i < n; i++) {
        const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const w = r[i][2] * 0.5 + 9;
        for (let k = 0; k < K; k++) {
          const s = -1 + 2 * k / (K - 1), x = r[i][0] - tz * s * w, z = r[i][1] + tx * s * w;
          let v = 0; for (const q of lamps) { const d2 = (q[0] - x) ** 2 + (q[2] - z) ** 2; if (d2 < 8100) v += Math.exp(-d2 / 1000); }
          pos.push(x, hCore(x, z) + 0.2, z); lv.push((1 - Math.exp(-1.6 * v)) * (1 - 0.9 * Math.abs(s) ** 2.5));
        }
        if (i < n - 1) for (let k = 0; k < K - 1; k++) { const q = base + i * K + k; idx.push(q, q + 1, q + K, q + 1, q + K + 1, q + K); }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lv', new THREE.Float32BufferAttribute(lv, 1)); g.setIndex(idx);
  const pools = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uN: NIGHT },
    vertexShader: 'attribute float lv; varying float vL; void main(){ vL=lv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uN; varying float vL; void main(){ gl_FragColor=vec4(vec3(1.,.92,.8)*smoothstep(0.,1.,vL)*uN*.85,1.); }',
    // max, not add: where pistes overlap their pools do not stack into white clouds
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  pools.renderOrder = 2; scene.add(pools);
  const lp = new THREE.BufferGeometry(); lp.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap(q => [q[0], q[1] + 9.7, q[2]]), 3));
  const lampPts = new THREE.Points(lp, glowMat(4.5, '#ffe2b4', 2.4)); lampPts.renderOrder = 5; scene.add(lampPts);
  NIGHTOBJ.push(pools, lampPts);
}

// ---------------- falling snow: flakes in a box that travels with the camera ----------------
const SNOWU = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uPx: PXS, uL: { value: 1 } };
const snow = (() => {
  const N = innerWidth < 760 ? 2400 : 4200, a = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) a[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const m = new THREE.ShaderMaterial({ uniforms: SNOWU, transparent: true, depthWrite: false,
    vertexShader: `uniform float uT, uPx; uniform vec3 uCam; varying float vA;
      void main(){ vec3 B=vec3(150.,80.,150.), s=position, p=s*B;
        p.y-=uT*(1.0+s.x*.8); p.x+=uT*1.2+sin(uT*.8+s.z*40.)*1.2; p.z+=cos(uT*.6+s.y*40.);
        p=mod(p-uCam+B*.5,B)+uCam-B*.5;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        float d=-mv.z; gl_PointSize=clamp(uPx*(.045+s.y*.05)/d,1.,8.); vA=smoothstep(.8,3.,d)*(1.-smoothstep(45.,72.,d)); }`,
    fragmentShader: 'uniform float uL; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.3,r)*vA*.85; if(a<.01) discard; gl_FragColor=vec4(vec3(uL),a); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 9; scene.add(pts); return pts;
})();

// ---------------- trees (real crowns from the canopy model) ----------------
function mergeColored(parts) {
  let n = 0; parts.forEach(p => n += p.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); col.set(p.attributes.color.array, o * 3);
    o += p.attributes.position.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
function paint(g, fn) {
  const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), v = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), v); c[i * 3] = v.r; c[i * 3 + 1] = v.g; c[i * 3 + 2] = v.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
const DARK = new THREE.Color('#14231d'), MID = new THREE.Color('#1f3a2e'), SNOW = new THREE.Color('#eef2f6');
// spruce seen from afar: snow-laden tiers with a ragged (star) rim, so the silhouette reads as branches, not a cone
function spruceTiers(tiers, seg, trunk) {
  const span = 0.825 / tiers;
  const parts = [...Array(tiers).keys()].map(k => {
    const y0 = 0.1 + k * span, y1 = Math.min(1.0, y0 + span * 1.8), r = 0.98 * (1 - k / (tiers + 0.4)) + 0.06;
    const g = new THREE.ConeGeometry(r, y1 - y0, seg, 1, true), p = g.attributes.position;
    for (let i = seg + 1; i < p.count; i++) { const j = (i - seg - 1) % seg, f = j % 2 ? 0.72 : 1.14; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); if (j % 2 === 0) p.setY(i, p.getY(i) - 0.035); }
    g.translate(0, (y0 + y1) / 2, 0); g.computeVertexNormals();
    return paint(g.toNonIndexed(), (x, y, z, ny, v) => { const tt = THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1); v.copy(DARK).lerp(MID, 0.5 * tt).lerp(SNOW, THREE.MathUtils.smoothstep(tt, 0.3, 0.95) * 0.82); });
  });
  if (trunk) parts.push(paint(new THREE.CylinderGeometry(0.03, 0.045, 0.16, 5, 1, true).translate(0, 0.06, 0).toNonIndexed(), (x, y, z, ny, v) => v.set('#3b2f28')));
  return mergeColored(parts);
}
// spruce up close: drooping branch cards with needles and snow (drawn on a canvas), around a dark core
function spruceTexture() {
  const W = 256, Hh = 128, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d'); let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cy = Hh / 2, BW = 222; g.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x0 = 6 + i / 30 * (BW - 24), span = (1 - x0 / BW) * 46 + 9;
    for (const sg of [-1, 1]) {
      const len = span * (0.75 + rnd() * 0.35), x1 = x0 + len * 0.75, y1 = cy + sg * len * 0.9;
      for (let k = 0; k < 12; k++) {
        const f = k / 12, px = x0 + (x1 - x0) * f, py = cy + (y1 - cy) * f, nl = 6.5 * (1 - f * 0.45);
        const c = 26 + rnd() * 18 | 0; g.strokeStyle = `rgb(${c - 8},${c + 22},${c + 6})`; g.lineWidth = 1.7;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + nl * 0.8, py - nl * 0.55); g.stroke();
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + nl * 0.8, py + nl * 0.55); g.stroke();
      }
    }
  }
  g.strokeStyle = '#3a2c22'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, cy); g.lineTo(BW - 8, cy); g.stroke();
  for (let i = 0; i < 90; i++) {   // snow lying on the branch
    const x = 4 + rnd() * (BW - 26), spread = (1 - x / BW) * 44 + 8, y = cy + (rnd() - 0.5) * spread * 1.5, r = 3 + rnd() * 7.5 * (1 - x / BW * 0.6);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(250,252,255,1)'); gr.addColorStop(0.6, 'rgba(238,244,250,.92)'); gr.addColorStop(1, 'rgba(232,240,248,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
  }
  // solid patches for the crown core and the bark (texture atlas, right edge)
  g.fillStyle = '#1b2f25'; g.fillRect(232, 6, 20, 52);
  for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < 0.35 ? 'rgba(236,242,248,.9)' : 'rgba(40,66,52,.9)'; g.fillRect(232 + rnd() * 18, 6 + rnd() * 50, 3, 3); }
  g.fillStyle = '#463830'; g.fillRect(232, 70, 20, 52);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso; return tx;
}
function spruceCards() {
  const pos = [], nor = [], uv = [];
  const P = (x, y, z, nx, ny, nz, u, v) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); };
  const PU = 236 / 256, PV0 = 1 - 58 / 128, PV1 = 1 - 8 / 128, BU = 240 / 256, BV = 1 - 96 / 128;
  // core cone and trunk use the solid patches
  const core = new THREE.ConeGeometry(0.42, 0.9, 7, 1, true).translate(0, 0.55, 0).toNonIndexed();
  for (let i = 0; i < core.attributes.position.count; i++) { const p = core.attributes.position, n = core.attributes.normal; P(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i) + 0.4, n.getZ(i), PU, PV0 + (PV1 - PV0) * (p.getY(i) - 0.1) / 0.9); }
  const tr = new THREE.CylinderGeometry(0.03, 0.05, 0.2, 5, 1, true).translate(0, 0.08, 0).toNonIndexed();
  for (let i = 0; i < tr.attributes.position.count; i++) { const p = tr.attributes.position, n = tr.attributes.normal; P(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), BU, BV); }
  const N = 11, UB = 222 / 256;
  for (let k = 0; k < N; k++) {
    const y = 0.11 + k * 0.077, r = 1.04 * Math.pow(Math.max(0, 1 - (y - 0.06) / 0.98), 0.9) + 0.05, M = k > 8 ? 4 : 6, drop = 0.14 * r, w = 0.72 * r;
    for (let j = 0; j < M; j++) {
      const th = k * 2.39 + j * Math.PI * 2 / M, cx = Math.cos(th), cz = Math.sin(th), px = -cz * w / 2, pz = cx * w / 2;
      const nx = cx * 0.42, ny = 0.9, nz = cz * 0.42;
      const at = f => { const rr = 0.04 + f * r; return [cx * rr, y - drop * Math.pow(f, 1.5), cz * rr]; };
      const fs = [0, 0.5, 1];
      for (let q = 0; q < 2; q++) {
        const a = at(fs[q]), b = at(fs[q + 1]), ua = fs[q] * UB, ub = fs[q + 1] * UB;
        const A0 = [a[0] + px, a[1], a[2] + pz], A1 = [a[0] - px, a[1], a[2] - pz], B0 = [b[0] + px, b[1], b[2] + pz], B1 = [b[0] - px, b[1], b[2] - pz];
        P(...A0, nx, ny, nz, ua, 0); P(...B0, nx, ny, nz, ub, 0); P(...B1, nx, ny, nz, ub, 1);
        P(...A0, nx, ny, nz, ua, 0); P(...B1, nx, ny, nz, ub, 1); P(...A1, nx, ny, nz, ua, 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const l = Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) || 1; n.setXYZ(i, n.getX(i) / l, n.getY(i) / l, n.getZ(i) / l); } }
  return g;
}
// bare winter beech: two crossed branch cards + one horizontal crown card, drawn on a canvas (no image files)
function beechTexture() {
  const W = 512, Hc = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hc;
  const g = cv.getContext('2d'); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.lineCap = 'round';
  const branch = (x, y, a, len, wd, d) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    g.strokeStyle = d > 3 ? 'rgba(150,140,134,.7)' : '#857b74'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (d < 4 && wd > 1.5) { g.strokeStyle = 'rgba(244,247,250,.95)'; g.lineWidth = wd * 0.5; g.beginPath(); g.moveTo(x, y - wd * 0.3); g.lineTo(x2, y2 - wd * 0.3); g.stroke(); }
    if (d >= 6 || len < 4) return;
    const n = d < 2 ? 3 : 2;
    for (let i = 0; i < n; i++) branch(x2, y2, a + (rnd() - 0.5) * 1.3, len * (0.62 + rnd() * 0.18), wd * 0.62, d + 1);
  };
  g.save(); g.beginPath(); g.rect(0, 0, W / 2, Hc); g.clip();
  g.fillStyle = 'rgba(160,150,146,.2)';
  for (let i = 0; i < 700; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); g.fillRect(128 + Math.cos(a) * r * 108 - 1, 200 + Math.sin(a) * r * 165 - 1, 2, 2); }
  branch(128, 512, -Math.PI / 2, 150, 12, 0);
  for (let i = 0; i < 4; i++) branch(128, 380 - i * 45, -Math.PI / 2 + (i % 2 ? -0.7 : 0.7), 70, 6, 1);
  g.restore();
  g.save(); g.beginPath(); g.rect(W / 2, 0, W / 2, Hc); g.clip();
  g.fillStyle = 'rgba(160,150,146,.24)';
  for (let i = 0; i < 1100; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); g.fillRect(384 + Math.cos(a) * r * 118 - 1, 256 + Math.sin(a) * r * 118 - 1, 2, 2); }
  for (let i = 0; i < 9; i++) branch(384, 256, i / 9 * 6.283 + rnd() * 0.3, 52, 7, 1);
  g.restore();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso; return tx;
}
const beech = (() => {
  const pos = [], uv = [], nor = [];
  const quad = (a, b, c, d, ua, ub) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(ua, 0, ub, 0, ub, 1, ua, 0, ub, 1, ua, 1); for (let i = 0; i < 6; i++) nor.push(0, 1, 0); };
  quad([-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0], 0, 0.5);
  quad([0, 0, -0.5], [0, 0, 0.5], [0, 1, 0.5], [0, 1, -0.5], 0, 0.5);
  const y = 0.62; pos.push(-0.5, y, -0.5, 0.5, y, -0.5, 0.5, y, 0.5, -0.5, y, -0.5, 0.5, y, 0.5, -0.5, y, 0.5);
  uv.push(0.5, 0, 1, 0, 1, 1, 0.5, 0, 1, 1, 0.5, 1); for (let i = 0; i < 6; i++) nor.push(0, 1, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
})();
const tmat = new THREE.MeshLambertMaterial({ vertexColors: true });
const nmat = new THREE.MeshLambertMaterial({ map: spruceTexture(), alphaTest: 0.42, side: THREE.DoubleSide, alphaToCoverage: true });
const bmat = new THREE.MeshLambertMaterial({ map: beechTexture(), alphaTest: 0.3, side: THREE.DoubleSide, alphaToCoverage: true });
// level of detail: card spruces near the eye, tiered ones in the middle distance, light ones far away
const SPR = { n: 0, pos: null, mat: null, col: null, meshes: [], box: new THREE.Box3() };
{
  const raw = res['trees.png'], n = MAP.trees, a = new Int16Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = raw[i] - 32768;
  let nc = 0, nd = 0; for (let i = 0; i < n; i++) (a[i * 4 + 3] < 0 ? nd++ : nc++);
  SPR.n = nc; SPR.pos = new Float32Array(nc * 3); SPR.mat = new Float32Array(nc * 16); SPR.col = new Float32Array(nc * 3);
  const md = new THREE.InstancedMesh(beech, bmat, nd);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  let ic = 0, id = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i * 4] / 10, z = a[i * 4 + 1] / 10, y = a[i * 4 + 2] / 10, hh = a[i * 4 + 3] / 10, h = Math.abs(hh);
    q.setFromAxisAngle(up, Math.random() * 6.283);
    const r = 0.85 + Math.random() * 0.25;
    if (hh > 0) {
      p.set(x, y - 0.6, z); s.set(h * 0.27 * r, h, h * 0.27 * r); m.compose(p, q, s); m.toArray(SPR.mat, ic * 16);
      SPR.pos[ic * 3] = x; SPR.pos[ic * 3 + 1] = y + h * 0.5; SPR.pos[ic * 3 + 2] = z; SPR.box.expandByPoint(p.set(x, y + h, z)); SPR.box.expandByPoint(p.set(x, y, z));
      const v = 0.82 + Math.random() * 0.3; SPR.col[ic * 3] = SPR.col[ic * 3 + 1] = SPR.col[ic * 3 + 2] = v; ic++;
    } else { p.set(x, y - 0.3, z); s.set(h * 0.7 * r, h, h * 0.7 * r); m.compose(p, q, s); md.setMatrixAt(id, m); md.setColorAt(id++, c.setScalar(0.92 + Math.random() * 0.16)); }
  }
  md.instanceMatrix.needsUpdate = true; md.computeBoundingSphere(); scene.add(md);
  const geos = [spruceCards(), spruceTiers(5, 9, true), spruceTiers(3, 8, false), spruceTiers(2, 6, false)], mats = [nmat, tmat, tmat, tmat];
  SPR.meshes = geos.map((g, L) => {
    const im = new THREE.InstancedMesh(g, mats[L], nc); im.setColorAt(0, c.setScalar(1)); im.count = 0; im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); return im;
  });
}
const lodAt = new THREE.Vector3(1e9, 0, 0); let lodAll = -1;
const LOD_R = [150, 650, 1300];
function updateTreeLOD(force) {
  const c = camera.position;
  if (!force && c.distanceToSquared(lodAt) < (mode === 'ride' ? 196 : 625)) return false;
  // camera far above the whole forest: everything stays in the light version, no re-upload needed
  const farAll = SPR.box.distanceToPoint(c) > LOD_R[2];
  if (farAll && lodAll === 1 && !force) { lodAt.copy(c); return false; }
  lodAt.copy(c); lodAll = farAll ? 1 : 0;
  const ms = SPR.meshes, cnt = [0, 0, 0, 0], R0 = LOD_R[0] ** 2, R1 = LOD_R[1] ** 2, R2 = LOD_R[2] ** 2;
  const MA = ms.map(m => m.instanceMatrix.array), CA = ms.map(m => m.instanceColor.array), P = SPR.pos, M = SPR.mat, CO = SPR.col;
  for (let i = 0; i < SPR.n; i++) {
    const dx = P[i * 3] - c.x, dy = P[i * 3 + 1] - c.y, dz = P[i * 3 + 2] - c.z, d2 = dx * dx + dy * dy + dz * dz;
    const L = farAll ? 3 : d2 < R0 ? 0 : d2 < R1 ? 1 : d2 < R2 ? 2 : 3, k = cnt[L]++, ma = MA[L], o = k * 16, s = i * 16;
    for (let q = 0; q < 16; q++) ma[o + q] = M[s + q];
    const ca = CA[L]; ca[k * 3] = CO[i * 3]; ca[k * 3 + 1] = CO[i * 3 + 1]; ca[k * 3 + 2] = CO[i * 3 + 2];
  }
  ms.forEach((m, L) => {
    m.count = cnt[L];
    m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, Math.max(16, cnt[L] * 16)); m.instanceMatrix.needsUpdate = true;
    m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, Math.max(3, cnt[L] * 3)); m.instanceColor.needsUpdate = true;
  });
  return true;
}

// ---------------- houses (OSM footprints as small gabled huts) ----------------
{
  const pos = [], colr = [], win = [], WALL = ['#4b382c', '#5a4434', '#7b6a5c', '#c9c2b6', '#a59a8c'].map(c => new THREE.Color(c)), ROOF = new THREE.Color('#eef2f6');
  const tri = (a, b, c, col) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) colr.push(col.r, col.g, col.b); };
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
  for (const [cx, cz, base, L, W, hgt, ang] of MAP.houses) {
    const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux;
    const top = hCore(cx, cz) + hgt, ridge = top + Math.min(W, 14) * 0.36, o = 0.7;
    const P = (u, v, y) => [cx + ux * u + vx * v, y, cz + uz * u + vz * v];
    const l = L / 2, w = W / 2, col = WALL[(Math.abs(cx * 7 + cz * 13) | 0) % WALL.length];
    const b = [P(-l, -w, base), P(l, -w, base), P(l, w, base), P(-l, w, base)], tp = [P(-l, -w, top), P(l, -w, top), P(l, w, top), P(-l, w, top)];
    for (let i = 0; i < 4; i++) quad(b[i], b[(i + 1) % 4], tp[(i + 1) % 4], tp[i], col);
    tri(tp[1], tp[2], P(l, 0, ridge), col); tri(tp[3], tp[0], P(-l, 0, ridge), col);
    quad(P(-l - o, -w - o, top - 0.35), P(l + o, -w - o, top - 0.35), P(l + o, 0, ridge), P(-l - o, 0, ridge), ROOF);
    quad(P(l + o, w + o, top - 0.35), P(-l - o, w + o, top - 0.35), P(-l - o, 0, ridge), P(l + o, 0, ridge), ROOF);
    // lit windows for the evening: a couple on each long wall, not in every house
    const rnd = k => { const v = Math.sin(cx * 12.9898 + cz * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
    if (rnd(0) < 0.8) {
      const nw = Math.max(1, Math.min(8, Math.floor(L / 4.5))), fl = hgt > 6 ? 2 : 1;
      for (const sv of [-1, 1]) for (let f = 0; f < fl; f++) for (let k = 0; k < nw; k++)
        if (rnd(1 + k + f * 9 + (sv > 0 ? 50 : 0)) < 0.55) win.push(...P(((k + 0.5) / nw - 0.5) * L * 0.85, sv * (w + 0.12), top - Math.min(hgt, 7) * (fl > 1 ? (f ? 0.3 : 0.7) : 0.5)));
    }
  }
  if (win.length) {
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(win, 3));
    const wp = new THREE.Points(wg, glowMat(1.5, '#ffc477', 1.2, true)); wp.renderOrder = 5; scene.add(wp); NIGHTOBJ.push(wp);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
}

// ---------------- lines: pistes and lifts ----------------
const lineMats = [];
function mkLine(pts, color, width, lift = 1.6, opacity = 1) {
  const g = new LineGeometry(); g.setPositions(pts.flatMap(p => [p[0], p[1] + lift, p[2]]));
  const m = new LineMaterial({ color, linewidth: width, transparent: opacity < 1, opacity, worldUnits: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  m.resolution.set(innerWidth, innerHeight); lineMats.push(m);
  const l = new Line2(g, m); l.computeLineDistances(); return l;
}
const pisteObjs = {}, overlays = [];
for (const p of MAP.pistes) {
  const grp = new THREE.Group(), c = COL[p.diff];
  const casing = [], main = [];
  for (const seg of p.segs) {
    const a = mkLine(seg, '#ffffff', 6, 2.2); a.renderOrder = 3; casing.push(a); grp.add(a);
    const b = mkLine(seg, c.l, 3.2, 2.2); b.renderOrder = 4; main.push(b); grp.add(b);
  }
  scene.add(grp); overlays.push(grp); pisteObjs[p.id] = { p, casing, main };
}
// beginner mode and today's status change how the map draws pistes and lifts
let easyOnly = false, showSample = false;
try { easyOnly = localStorage.getItem('c3d-easy') === '1'; } catch (e) {}
const isEasy = p => p.diff === 'green' || (p.diff === 'blue' && p.maxGrad <= 30);
const ST = () => STATUS ? (showSample ? STATUS.sample : STATUS.station) : null;
const pisteShut = p => { const s = ST(); return !!(s && s.open && s.pistes[p.id] && !s.pistes[p.id].open); };
const liftShut = L => { const s = ST(); return !!(s && s.open && s.lifts[L.ref] && !s.lifts[L.ref].open); };
const C_DIM = new THREE.Color('#e8edf3'), C_SHUT = new THREE.Color('#98a1ad');
function stylePistes(sel) {
  for (const { p, casing, main } of Object.values(pisteObjs)) {
    const on = p.id === sel, shut = pisteShut(p), dim = (sel && !on) || (!sel && easyOnly && !isEasy(p)), c = COL[p.diff];
    casing.forEach(l => { l.material.linewidth = on ? 11 : dim ? 4 : 6; l.material.color.set(dim ? '#e8edf3' : '#ffffff'); l.renderOrder = on ? 6 : 3; });
    main.forEach(l => { l.material.linewidth = on ? 6.5 : dim ? 2.4 : 3.2; l.material.color.set(shut ? C_SHUT : on ? c.d : c.l); if (dim) l.material.color.lerp(C_DIM, easyOnly && !sel ? 0.7 : 0.45); l.renderOrder = on ? 7 : 4; });
  }
}
stylePistes(null);

// ---------------- lifts: cables, pylons, stations, moving chairs and platters ----------------
const liftPick = [], liftObjs = {}, movers = [];
const steel = new THREE.MeshLambertMaterial({ color: '#3a3f47' });
const stationMat = new THREE.MeshLambertMaterial({ color: '#8e98a6' }), roofMat = new THREE.MeshLambertMaterial({ color: '#eef2f6' }), wheelMat = new THREE.MeshLambertMaterial({ color: '#c2262e' });
const staticGrp = new THREE.Group();   // pylons, stations, wheels: baked into one mesh below (one draw call)
function station(at, dir, big) {
  const grp = new THREE.Group(), w = big ? 9 : 3.2, l = big ? 12 : 3.4, h = big ? 4.6 : 2.6;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), stationMat); b.position.y = h / 2 - 0.4; grp.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 0.6, l + 1.2), roofMat); r.position.y = h - 0.2; grp.add(r);
  grp.position.copy(at); grp.lookAt(at.clone().add(dir)); staticGrp.add(grp); return grp;
}
function buildLift(L, neighbor) {
  const g = L.pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), cab = L.cab, kind = L.kind || L.sub;
  const dir = g[g.length - 1].clone().sub(g[0]).setY(0).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x);
  const cable = g.map((v, i) => v.clone().add(new THREE.Vector3(0, (i === 0 || i === g.length - 1) ? cab * 0.7 : cab, 0)));
  const offs = kind === 'chair' ? [-2.3, 2.3] : kind === 'platter' ? [-0.9, 0.9] : [0];
  for (const o of offs) {
    const pts = cable.map(v => [v.x + side.x * o, v.y, v.z + side.z * o]);
    const l = mkLine(pts, '#2a2e35', kind === 'chair' ? 1.6 : 1.1, 0); l.renderOrder = 2; scene.add(l);
  }
  if (kind === 'chair' || kind === 'platter') {   // carriers run up on one side and come back on the other
    const o = kind === 'chair' ? 2.3 : 0.9;
    const upP = cable.map(v => v.clone().addScaledVector(side, o)), dnP = cable.slice().reverse().map(v => v.clone().addScaledVector(side, -o));
    const path = upP.concat(dnP, [upP[0].clone()]), cum = [0];
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + path[i].distanceTo(path[i - 1]));
    let upLen = 0; for (let i = 1; i < upP.length; i++) upLen += upP[i].distanceTo(upP[i - 1]);
    const sp = kind === 'chair' ? 24 : 13;
    movers.push({ kind, path, cum, len: cum[cum.length - 1], upLen, sp, n: Math.floor(cum[cum.length - 1] / sp), speed: kind === 'chair' ? 2.3 : 2.6 });
  }
  if (kind === 'carpet') { const l = mkLine(g.map(v => [v.x, v.y, v.z]), '#2f3640', 5, 0.35); scene.add(l); }
  if (kind !== 'carpet') {
    for (let i = 0; i < g.length; i++) {
      const end = i === 0 || i === g.length - 1, hgt = (end ? cab * 0.7 : cab) + 0.6;
      if (end && kind === 'chair') {   // station: building, red bull-wheel the cable turns around
        const out = i === 0 ? dir.clone().negate() : dir.clone();
        station(g[i].clone().addScaledVector(out, 5).setY(hCore(g[i].x + out.x * 5, g[i].z + out.z * 5)), dir, true);
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.45, 24), wheelMat); wh.position.copy(cable[i]).addScaledVector(out, 0.6); staticGrp.add(wh);
        continue;
      }
      if (i === 0 && !neighbor && kind !== 'rope') station(g[0].clone().addScaledVector(side, 4.5).addScaledVector(dir, -1.5), dir, false);
      const py = new THREE.Mesh(new THREE.CylinderGeometry(kind === 'chair' ? 0.35 : 0.18, kind === 'chair' ? 0.5 : 0.25, hgt, 6), steel);
      py.position.copy(g[i]).add(new THREE.Vector3(0, hgt / 2 - 0.3, 0)); staticGrp.add(py);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(kind === 'chair' ? 5.6 : 2.4, 0.3, 0.3), steel);
      bar.position.copy(g[i]).add(new THREE.Vector3(0, hgt - 0.5, 0)); bar.lookAt(bar.position.clone().add(dir)); bar.rotateY(Math.PI / 2); staticGrp.add(bar);
    }
  }
  if (!neighbor) {
    const dense = [];
    for (let i = 0; i < cable.length - 1; i++) for (let k = 0; k < 1; k += 0.1) dense.push(cable[i].clone().lerp(cable[i + 1], k));
    // map line on top: dark with a white casing, like the printed piste map
    const lp = cable.map(v => [v.x, v.y, v.z]);
    const ca = mkLine(lp, '#ffffff', kind === 'chair' ? 6 : 5, 0.3); ca.renderOrder = 3;
    const ma = mkLine(lp, '#1f242b', kind === 'chair' ? 3 : 2.4, 0.3); ma.renderOrder = 4;
    const grp = new THREE.Group(); grp.add(ca, ma); scene.add(grp); overlays.push(grp);
    liftObjs[L.ref] = { L, ca, ma, cable, dir, side, g };
    liftPick.push({ L, pts: dense, mid: cable[Math.floor(cable.length / 2)].clone().lerp(cable[Math.ceil(cable.length / 2)], 0.5) });
  }
}
MAP.lifts.forEach(L => buildLift(L, false));
MAP.neighbors.filter(n => n.kind === 'lift').forEach(L => buildLift(L, true));
MAP.neighbors.filter(n => n.kind === 'piste').forEach(n => { const l = mkLine(n.pts, '#9fbbf2', 2.2, 2.2); scene.add(l); overlays.push(l); });
{
  staticGrp.updateMatrixWorld(true); const parts = [];
  staticGrp.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed();
    const col = o.material.color; parts.push(paint(g, (x, y, z, ny, v) => v.copy(col)));
  });
  scene.add(new THREE.Mesh(mergeColored(parts), new THREE.MeshLambertMaterial({ vertexColors: true })));
}
function styleLifts(sel) {
  for (const o of Object.values(liftObjs)) {
    const on = o.L.ref === sel, big = o.L.kind === 'chair', dim = (sel && !on) || (!sel && easyOnly && !EASY_LIFTS.has(o.L.ref)) || liftShut(o.L);
    o.ca.material.linewidth = on ? (big ? 10 : 8) : dim ? 3.5 : (big ? 6 : 5);
    o.ma.material.linewidth = on ? (big ? 5 : 4) : dim ? 1.8 : (big ? 3 : 2.4);
    o.ma.material.color.set(dim ? '#7d8590' : '#1f242b');
  }
}
// carrier geometry: chair (grip, hanger, seat, back, foot bar) and platter (pole + disc)
function mergeBoxes(parts) {
  const cg = new THREE.BufferGeometry(), gs = parts.map(g => g.toNonIndexed()), cnt = gs.reduce((a, g) => a + g.attributes.position.count, 0), cp = new Float32Array(cnt * 3), cn = new Float32Array(cnt * 3);
  let co = 0; for (const g of gs) { cp.set(g.attributes.position.array, co * 3); cn.set(g.attributes.normal.array, co * 3); co += g.attributes.position.count; }
  cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('normal', new THREE.BufferAttribute(cn, 3)); return cg;
}
const chairGeo = mergeBoxes([new THREE.BoxGeometry(0.07, 2.1, 0.07).translate(0, -1.05, 0), new THREE.BoxGeometry(0.9, 0.07, 0.07).translate(0, -0.05, 0),
  new THREE.BoxGeometry(2.0, 0.1, 0.62).translate(0, -2.45, 0.05), new THREE.BoxGeometry(2.0, 0.72, 0.08).translate(0, -2.05, -0.28),
  new THREE.BoxGeometry(2.0, 0.05, 0.05).translate(0, -2.0, 0.42)]);
const platGeo = mergeBoxes([new THREE.BoxGeometry(0.05, 3.6, 0.05).translate(0, -1.8, 0), new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10).translate(0, -3.62, 0)]);
const moverMesh = {
  chair: new THREE.InstancedMesh(chairGeo, steel, movers.filter(m => m.kind === 'chair').reduce((a, m) => a + m.n, 0)),
  platter: new THREE.InstancedMesh(platGeo, new THREE.MeshLambertMaterial({ color: '#4a5260' }), movers.filter(m => m.kind === 'platter').reduce((a, m) => a + m.n, 0)),
};
Object.values(moverMesh).forEach(m => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); });
const MV = { p: new THREE.Vector3(), d: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), m: new THREE.Matrix4(), z: new THREE.Vector3(0, 0, 1) };
let animT = 0;
function updateMovers(hideNear = false) {
  const idx = { chair: 0, platter: 0 };
  for (const mv of movers) {
    const mesh = moverMesh[mv.kind];
    for (let i = 0; i < mv.n; i++) {
      let s = (i * mv.sp + animT * mv.speed) % mv.len;
      let lo = 0, hi = mv.cum.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (mv.cum[mid] <= s) lo = mid; else hi = mid; }
      const a = mv.path[lo], b = mv.path[hi], f = (s - mv.cum[lo]) / Math.max(1e-6, mv.cum[hi] - mv.cum[lo]);
      MV.p.copy(a).lerp(b, f); MV.d.copy(b).sub(a).setY(0).normalize();
      MV.q.setFromUnitVectors(MV.z, MV.d);
      const k = mv.kind === 'platter' && s > mv.upLen ? 0.4 : 1;
      // during a ride the camera overtakes chairs on its own cable: hide the ones it would pass through
      const z = hideNear && MV.p.distanceToSquared(camera.position) < 256 ? 0 : 1;
      MV.s.set(z, k * z, z); MV.m.compose(MV.p, MV.q, MV.s); mesh.setMatrixAt(idx[mv.kind]++, MV.m);
    }
  }
  Object.values(moverMesh).forEach(m => m.instanceMatrix.needsUpdate = true);
}
updateMovers();
const liftMid = movers.map(m => m.path[Math.floor(m.path.length / 4)]);
const moversNear = () => mode === 'ride' || liftMid.some(v => camera.position.distanceTo(v) < 1500);

// ---------------- HTML labels ----------------
const labels = [];
const labBox = $('#labels');
function addLabel(cls, html, v, data, maxD = 6000) { const e = document.createElement('div'); e.className = 'lb ' + cls; e.innerHTML = html; labBox.appendChild(e); const L = { e, v, data, maxD, vis: true, x: 0, y: 0 }; labels.push(L); return L; }
function badgeStyle(e, diff) { e.style.background = COL[diff].d; e.style.color = '#fff'; }
for (const p of MAP.pistes) {
  const r = p.ride[Math.floor(p.ride.length * (p.nursery ? 0.5 : p.id === '4' ? 0.3 : 0.42))];
  const L = addLabel('pn', p.ref, new THREE.Vector3(r[0], r[1] + 6, r[2]), { piste: p.id }, p.nursery ? 2200 : 6000); badgeStyle(L.e, p.diff);
}
for (const lp of liftPick) addLabel('lf', lp.L.ref, lp.mid.clone().add(new THREE.Vector3(0, 4, 0)), { lift: lp.L.ref }, lp.L.kind === 'chair' ? 6000 : 2600);
for (const l of MAP.labels) { const L = addLabel(l.kind === 'station' ? 'st' : 'poi', '', new THREE.Vector3(l.p[0], l.p[1] + 40, l.p[2])); L.e.textContent = l.t; }
const POI_KIND = { ticket: 'ticket', parking: 'parking', rental: 'rental', wc: 'wc', food: 'food', hotel: 'hotel', camera: 'camera' };
const poiText = id => t('poi')[id === 'pd2' ? 'pd' : id];
const POIS = MAP.pois.map(p => ({ ...p, v: new THREE.Vector3(p.p[0], p.p[1], p.p[2]) }));
if (!SD || SD.id === 'cienkow') { // the station's café and its four live cameras (approximate places, from the station's descriptions)
  const at = (x, z) => [x, hCore(x, z), z], A = MAP.lifts.find(L => L.ref === 'A'), wc = MAP.pois.find(p => p.id === 'wc');
  const add = (id, kind, p) => POIS.push({ id, kind, p, v: new THREE.Vector3(p[0], p[1], p[2]) });
  if (wc) add('peron', 'food', at(wc.p[0] + 7, wc.p[2] + 6));
  if (A) {
    const b = A.pts[0], e = A.pts[A.pts.length - 1], dx = e[0] - b[0], dz = e[2] - b[2], l = Math.hypot(dx, dz);
    add('cam1', 'camera', at(e[0] + dz / l * 18 + dx / l * 8, e[2] - dx / l * 18 + dz / l * 8));
    add('cam3', 'camera', at(b[0] - dz / l * 16 - dx / l * 10, b[2] + dx / l * 16 - dz / l * 10));
  }
  const p1 = MAP.pistes.find(p => p.id === '1'); if (p1) { const q = p1.ride[Math.floor(p1.ride.length * 0.12)]; add('cam2', 'camera', at(q[0] + 14, q[2])); }
  const kids = ['6', '7', '8'].map(id => MAP.pistes.find(p => p.id === id)).filter(Boolean).map(p => p.ride[Math.floor(p.ride.length / 2)]);
  if (kids.length) add('cam4', 'camera', at(kids.reduce((a, q) => a + q[0], 0) / kids.length + 10, kids.reduce((a, q) => a + q[2], 0) / kids.length));
}
for (const p of POIS) {
  const far = ['kasa', 'pd', 'topfood'].includes(p.id);
  const L = addLabel('pm', `<i style="background:${ICON[POI_KIND[p.kind]].c}">${icon(POI_KIND[p.kind])}</i>`, p.v.clone().add(new THREE.Vector3(0, 3, 0)), { poi: p.id }, far ? 3600 : 1500);
  p.label = L;
}
const vtmp = new THREE.Vector3();
function placeLabels() {
  const w = innerWidth, h = innerHeight, hide = mode !== 'map';
  for (const L of labels) {
    vtmp.copy(L.v).project(camera);
    const vis = !hide && !L.off && vtmp.z < 1 && vtmp.z > -1 && Math.abs(vtmp.x) < 1.1 && Math.abs(vtmp.y) < 1.1 && camera.position.distanceTo(L.v) < L.maxD;
    if (vis !== L.vis) { L.e.style.display = vis ? '' : 'none'; L.vis = vis; }
    if (vis) {
      const x = (vtmp.x + 1) / 2 * w, y = (1 - vtmp.y) / 2 * h;
      if (Math.abs(x - L.x) > 0.3 || Math.abs(y - L.y) > 0.3) { L.x = x; L.y = y; L.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
    }
  }
}

// ---------------- controls & camera moves ----------------
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.11;
controls.screenSpacePanning = false; controls.maxPolarAngle = 1.36; controls.minDistance = 90; controls.maxDistance = 5200;
controls.rotateSpeed = 0.85; controls.zoomSpeed = 1.15; controls.panSpeed = 1.0; controls.zoomToCursor = true;
const HOME = (() => {
  const hm = (SD && SD.home) || {}, tg = hm.tgt || [60, 40];   // the station's overview: target [x, z], camera direction, distance [wide, portrait]
  const tgt = new THREE.Vector3(tg[0], 0, tg[1]); tgt.y = hCore(tgt.x, tgt.z) + 40;
  const portrait = innerHeight > innerWidth * 1.1, dist = portrait ? (hm.dist || [1750, 2500])[1] : (hm.dist || [1750, 2500])[0];
  const dir = new THREE.Vector3(...(hm.dir || [0.3, 0.92, -0.9])).normalize();
  return { pos: tgt.clone().add(dir.multiplyScalar(dist)), tgt };
})();
camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); controls.update();
let fly = null;
function flyTo(pos, tgt, dur = 1.2, done) {
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: tgt.clone(), d: RM ? 0.01 : dur, s: 0, done };
  controls.enabled = false;
}
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function frameBox(pts, down, minR = 180) {
  const box = new THREE.Box3();
  pts.forEach(q => box.expandByPoint(vtmp.set(q[0], q[1], q[2])));
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const side = new THREE.Vector3(-down.z, 0, down.x);
  const r = Math.max(sz.x, sz.z, minR), portrait = innerHeight > innerWidth;
  const dist = r * (portrait ? 2.3 : 1.45) + 160;
  const dir = down.clone().multiplyScalar(0.92).add(side.multiplyScalar(0.42)).setY(0.78).normalize();
  flyTo(c.clone().add(dir.multiplyScalar(dist)), c, 1.2);
}
function framePiste(p) {
  const a = p.ride[0], b = p.ride[p.ride.length - 1];
  frameBox(p.segs.flat(), new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize());
}
function clampTarget() {
  const t = controls.target, lim = 1250;
  t.x = Math.max(-lim, Math.min(lim, t.x)); t.z = Math.max(-lim, Math.min(lim, t.z));
  const gy = hCore(t.x, t.z); if (t.y < gy) t.y = gy;
  const cy = (Math.abs(camera.position.x) < H && Math.abs(camera.position.z) < H) ? hCore(camera.position.x, camera.position.z) : 500;
  if (camera.position.y < cy + 25) camera.position.y = cy + 25;
}

// ---------------- UI: panel, sheets ----------------
let mode = 'map', selected = null, selLift = null, selPoi = null, tab = 'runs';
const pName = p => (SD && SD.pisteName && SD.pisteName[p.id]) ? SD.pisteName[p.id][lang] : `${t('piste')} ${p.ref}`;
const SVC = ((SD && SD.svc) || ['kasa', 'pg', 'pd', 'rent', 'wc', 'bistro', 'peron', 'topfood', 'hotel', 'cam1', 'cam2', 'cam3', 'cam4']).map(id => POIS.find(p => p.id === id)).filter(Boolean);
const liftName = L => (SD && SD.liftKind && SD.liftKind[L.ref]) ? SD.liftKind[L.ref][lang] : L.name.includes('„') ? `${t('kinds')[L.kind]} ${L.name.slice(L.name.indexOf('„'))}` : t('kinds')[L.kind];
function renderList() {
  document.querySelectorAll('#tabs button').forEach(b => {
    b.setAttribute('aria-selected', b.dataset.tab === tab);
    b.querySelector('i').textContent = b.dataset.tab === 'runs' ? MAP.pistes.length : b.dataset.tab === 'lifts' ? MAP.lifts.length : SVC.length;
  });
  if (tab === 'runs') $('#list').innerHTML = `<button class="easy" id="easy" role="switch" aria-checked="${easyOnly}"><span><b>${t('easy')}</b><small>${t('easyS')}</small></span><i></i></button>`
    + MAP.pistes.filter(p => !easyOnly || isEasy(p)).map(p => `<button class="row${selected === p.id ? ' sel' : ''}" data-id="${p.id}"><span class="badge${pisteShut(p) ? ' shut' : ''}" style="background:${COL[p.diff].d}">${p.ref}</span><span><b>${pName(p)}</b><small>${diffName(p)} · ${fmt(p.off)} m${pisteShut(p) ? ` · <em>${t('pClosed')}</em>` : ''}</small></span></button>`).join('');
  else if (tab === 'lifts') $('#list').innerHTML = MAP.lifts.map(L => `<button class="row${selLift === L.ref ? ' sel' : ''}" data-lift="${L.ref}"><span class="lbadge${liftShut(L) ? ' shut' : ''}">${L.ref}</span><span><b>${liftName(L)}</b><small>${fmt(L.length)} m · +${fmt(L.rise)} m${liftShut(L) ? ` · <em>${t('lClosed')}</em>` : ''}</small></span></button>`).join('');
  else $('#list').innerHTML = SVC.map(p => `<button class="row${selPoi === p.id ? ' sel' : ''}" data-poi="${p.id}"><span class="ibadge" style="background:${ICON[POI_KIND[p.kind]].c}">${icon(POI_KIND[p.kind])}</span><span><b>${poiText(p.id).n}</b><small>${poiText(p.id).k}</small></span></button>`).join('');
}
function applyLang() {
  document.documentElement.lang = lang === 'ua' ? 'uk' : lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  renderList();
  if (selected && $('#sheet').classList.contains('on')) fillSheet(MAP.pistes.find(p => p.id === selected));
  if (selLift && $('#lsheet').classList.contains('on')) fillLift(MAP.lifts.find(L => L.ref === selLift));
  if (selPoi && $('#psheet').classList.contains('on')) fillPoi(POIS.find(p => p.id === selPoi));
  if (ride) { $('#mname').textContent = ride.lift ? `${t('liftOf')} ${ride.lift.ref}` : pName(ride.p); $('#hspdl').textContent = ride.lift ? t('up') : t('speed'); }
  $('#rexit').setAttribute('aria-label', t('menu'));
  if (doneInfo) fillDone(doneInfo);
  renderCard();
  if ($('#wsheet').classList.contains('on')) fillStatus();
  if (route && $('#rsheet').classList.contains('on')) showRoute(route.p, route.from);
  document.querySelectorAll('[data-ta]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.ta)); e.title = t(e.dataset.ta); });
  document.querySelectorAll('#mood button').forEach(b => b.textContent = t('mood')[b.dataset.m]);
}

function profileSVG(svg, p) {
  const W = svg.clientWidth || 380, Hh = svg.clientHeight || 84, pr = p.profile, L = pr[pr.length - 1][0];
  const lo = Math.min(...pr.map(q => q[1])), hi = Math.max(...pr.map(q => q[1]));
  const X = d => d / L * W, Y = v => 6 + (hi - v) / Math.max(1, hi - lo) * (Hh - 20);
  // steepest stretch (~45 m), skiing parts only
  let best = 0, bi = 0; const win = Math.max(2, Math.round(45 / (L / (pr.length - 1))));
  for (let i = 0; i + win < pr.length; i++) {
    if (pr.slice(i, i + win + 1).some(q => q[2])) continue;
    const g = (pr[i][1] - pr[i + win][1]) / (pr[i + win][0] - pr[i][0]); if (g > best) { best = g; bi = i; }
  }
  const path = arr => arr.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('');
  const line = path(pr), steep = path(pr.slice(bi, bi + win + 1));
  const tow = pr.map((q, i) => i).filter(i => pr[i][2]);
  const towPath = tow.length ? path(pr.slice(Math.max(0, tow[0] - 1), tow[tow.length - 1] + 2)) : '';
  const c = COL[p.diff].d, mx = X((pr[bi][0] + pr[bi + win][0]) / 2), my = Y((pr[bi][1] + pr[bi + win][1]) / 2);
  svg.innerHTML = `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
  <path d="${line}L${W},${Hh}L0,${Hh}Z" fill="url(#pg)"/><path d="${line}" fill="none" stroke="${c}" stroke-width="2"/>
  ${towPath ? `<path d="${towPath}" fill="none" stroke="#15171c" stroke-width="4"/><path d="${towPath}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2" stroke-dasharray="3 3"/>` : ''}
  <path d="${steep}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <text x="${Math.min(W - 4, Math.max(4, mx))}" y="${Math.min(Hh - 4, my + 18)}" fill="rgba(255,255,255,.8)" font-size="10.5" font-weight="600" letter-spacing=".06em" text-anchor="${mx > W * 0.7 ? 'end' : mx < W * 0.3 ? 'start' : 'middle'}">${t('steep').toUpperCase()} · ${p.maxGrad}%</text>
  <text x="0" y="${Hh + 2}" fill="rgba(255,255,255,.5)" font-size="10.5" dominant-baseline="hanging">${fmt(hi)} m</text>
  <text x="${W}" y="${Hh + 2}" fill="rgba(255,255,255,.5)" font-size="10.5" text-anchor="end" dominant-baseline="hanging">${fmt(lo)} m</text>`;
}
const tile = (v, u, l) => `<div class="tile"><strong class="num">${v}<small style="font-size:14px;font-weight:500"> ${u}</small></strong><span>${l}</span></div>`;
function fillSheet(p) {
  const b = $('#sbadge'); b.textContent = p.ref; badgeStyle(b, p.diff);
  $('#skind').textContent = `${pName(p)} · ${diffName(p)}`;
  $('#sname').textContent = pName(p);
  const endN = SD && SD.endName && SD.endName[p.id];
  $('#swhere').textContent = `${t('where')} · ${p.nursery ? `${t('along')} ${p.lift}` : endN ? endN[lang] : (!SD || SD.id === 'cienkow') && p.id === '2' ? t('endC') : t('endV')}`;
  const sq = ST() && ST().pistes[p.id];
  $('#sinfo').innerHTML = statusChip(sq && sq.open, sq && sq.snow, false) + `<span>${t('litv')[p.lit]}</span>` + (p.tow && p.tow.length ? `<span>${t('viaC')}</span>` : '');
  $('#stiles').innerHTML = tile(fmt(p.off), 'm', t('len')) + tile(fmt(p.drop), 'm', t('drop')) + tile(p.maxGrad, '%', t('maxg'));
  $('#sgo').innerHTML = `${t('ride')} <span aria-hidden="true">→</span>`;
  $('#shw').innerHTML = `${t('how')} <span aria-hidden="true">→</span>`;
  requestAnimationFrame(() => profileSVG($('#sprof'), p));
}
function fillLift(L) {
  $('#lbadge').textContent = L.ref; $('#lkind').textContent = `${t('liftOf')} ${L.ref}`;
  $('#lname').textContent = liftName(L);
  $('#lwhere').textContent = `${t('where')} · ${fmt(L.pts[0][1])} → ${fmt(L.pts[L.pts.length - 1][1])} m`;
  const lq = ST() && ST().lifts[L.ref];
  $('#linfo').innerHTML = statusChip(lq && lq.open, 0, true) + (L.lit ? `<span>${t('litL')}</span>` : '');
  $('#ltiles').innerHTML = tile(fmt(L.length), 'm', t('liftLen')) + tile(fmt(L.rise), 'm', t('rise')) + tile(fmt(L.cap), t('cap'), t('capT'));
  $('#lgo').innerHTML = `${t('rideUp')} <span aria-hidden="true">↗</span>`;
}
const kasa = POIS.find(p => p.id === 'kasa');
function fillPoi(p) {
  const tx = poiText(p.id), k = POI_KIND[p.kind];
  const b = $('#pbadge'); b.style.background = ICON[k].c; b.innerHTML = icon(k);
  $('#pkind').textContent = tx.k; $('#pname').textContent = tx.n; $('#pwhere').textContent = tx.w;
  const rows = tx.rows.slice();
  if (p.kind === 'parking' && kasa) rows.unshift([t('walk'), `≈ ${Math.max(1, Math.round(p.v.distanceTo(kasa.v) * 1.25 / 75))} ${t('walkU')}`]);
  $('#prows').innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[2] ? `<a href="tel:${r[2]}">${r[1]}</a>` : r[1]}</dd></div>`).join('');
  $('#prows').style.display = rows.length ? '' : 'none';
  $('#pextra').innerHTML = poiExtra(p);
}
function poiExtra(p) {   // ticket prices and the shop at the ticket office; the live view for cameras
  if (p.id === 'kasa') {
    return `<div class="cap" style="margin-top:14px">${t('priceT')}</div><table class="price"><thead><tr><th></th><th>${t('normal')}</th><th>${t('reduced')}</th></tr></thead><tbody>`
      + t('prices').map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]} zł</td><td class="num">${r[2] ? r[2] + ' zł' : '–'}</td></tr>`).join('')
      + `</tbody></table><p class="note">${t('priceNote')}</p><a class="go" href="${LINK.skipass}" target="_blank" rel="noopener">${t('buy')} <span aria-hidden="true">↗</span></a>`;
  }
  if (p.kind === 'camera') return `<a class="go" href="${LINK.cams}" target="_blank" rel="noopener">${t('camOpen')} <span aria-hidden="true">↗</span></a>`;
  return '';
}
function closeSheets() { ['#sheet', '#lsheet', '#psheet', '#dsheet', '#srcsheet', '#wsheet', '#rsheet'].forEach(s => $(s).classList.remove('on')); viewOffset(0); }
let sheetPx = 0;
function viewOffset(px) { sheetPx = px; applyOffset(); }
function applyOffset() {
  // keep the subject in the free part of a phone screen: above an open sheet, or right of / below the open list
  const w = innerWidth, h = innerHeight, phone = w < 760;
  let dx = 0, dy = 0;
  if (phone && sheetPx > 0) dy = sheetPx / 2;
  else if (phone && mode === 'map' && !$('#panel').classList.contains('min')) { dx = -w * 0.14; dy = -h * 0.1; }
  offT.x = dx; offT.y = dy; dirty = true;
}
const off = { x: 0, y: 0 }, offT = { x: 0, y: 0 };
function stepOffset(dt) {
  if (Math.abs(off.x - offT.x) < 0.5 && Math.abs(off.y - offT.y) < 0.5) { if (off.x !== offT.x || off.y !== offT.y) { off.x = offT.x; off.y = offT.y; } else return false; }
  else { const k = RM ? 1 : Math.min(1, dt * 7); off.x += (offT.x - off.x) * k; off.y += (offT.y - off.y) * k; }
  if (off.x || off.y) camera.setViewOffset(innerWidth, innerHeight, off.x, off.y, innerWidth, innerHeight); else camera.clearViewOffset();
  return true;
}
function openSheet(sel) { $(sel).classList.add('on'); if (innerWidth < 760) $('#panel').classList.add('min'); requestAnimationFrame(() => viewOffset($(sel).offsetHeight)); hint(false); }
function clearSel() { clearRoute(); selected = null; selLift = null; selPoi = null; stylePistes(null); styleLifts(null); markLabels(); }
function select(id, fly = true) {
  clearSel(); selected = id; stylePistes(id); closeSheets(); markLabels(); setHash(id ? 'trasa-' + id : '');
  if (!id) { renderList(); $('#panel').classList.remove('min'); applyOffset(); return; }
  if (tab !== 'runs') tab = 'runs';
  renderList();
  const p = MAP.pistes.find(x => x.id === id); fillSheet(p); openSheet('#sheet');
  if (fly) framePiste(p);
}
function showLift(L, fly = true) {
  clearSel(); closeSheets(); selLift = L.ref; styleLifts(L.ref); markLabels(); tab = 'lifts'; renderList(); setHash('wyciag-' + L.ref.toLowerCase());
  fillLift(L); openSheet('#lsheet');
  if (fly) { const a = L.pts[0], b = L.pts[L.pts.length - 1]; frameBox(L.pts, new THREE.Vector3(a[0] - b[0], 0, a[2] - b[2]).normalize(), 140); }
}
function showPoi(p, fly = true) {
  clearSel(); closeSheets(); selPoi = p.id; tab = 'svc'; renderList(); setHash(POI_HASH[p.id] || '');
  fillPoi(p); openSheet('#psheet');
  if (fly) {
    const d = camera.position.clone().sub(controls.target).setY(0); if (d.lengthSq() < 1) d.set(0, 0, -1); d.normalize();
    flyTo(p.v.clone().add(d.multiplyScalar(240)).add(new THREE.Vector3(0, 200, 0)), p.v.clone().add(new THREE.Vector3(0, 10, 0)), 1.2);
  }
}
$('#list').addEventListener('click', e => {
  if (e.target.closest('#easy')) { setEasy(!easyOnly); return; }
  const b = e.target.closest('.row'); if (!b) return;
  if (b.dataset.id) select(b.dataset.id);
  else if (b.dataset.lift) showLift(MAP.lifts.find(L => L.ref === b.dataset.lift));
  else if (b.dataset.poi) showPoi(POIS.find(p => p.id === b.dataset.poi));
});
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; renderList(); });
const closeAll = () => { clearSel(); closeSheets(); renderList(); $('#panel').classList.remove('min'); applyOffset(); setHash(''); };
$('#sx').onclick = () => select(null);
$('#lx').onclick = closeAll; $('#px').onclick = closeAll;
$('#fold').onclick = () => { $('#panel').classList.toggle('min'); applyOffset(); };
$('#reset').onclick = () => { select(null, false); flyTo(HOME.pos, HOME.tgt, 1.2); };
$('#srcb').onclick = () => { closeSheets(); $('#srcsheet').classList.add('on'); };
$('#srx').onclick = () => closeSheets();
document.querySelectorAll('#lang button').forEach(b => b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem('c3d-lang', lang); } catch (e) {} applyLang(); });
let hintT = 0;
function hint(on) { $('#hint').classList.toggle('hide', !on); clearTimeout(hintT); if (on) hintT = setTimeout(() => hint(false), 5000); }

// ================= today's status and weather =================
const TOPH = Math.max(...MAP.pistes.map(p => p.top)), BOTH = Math.min(...MAP.pistes.filter(p => !p.nursery).map(p => p.bottom));
const dec = v => lang === 'en' ? String(v) : String(v).replace('.', ',');
const fmtT = v => { const r = Math.round(v); return (r < 0 ? '−' + (-r) : String(r)) + '°'; };
const fmtCm = v => dec(v < 10 ? v.toFixed(1) : Math.round(v)) + ' cm';
const stamp = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(iso || ''); return m ? `${m[3]}.${m[2]}, ${m[4]}:${m[5]}` : ''; };
const wxKind = c => c === 0 ? 'clear' : c <= 2 ? 'part' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'rain' : c <= 86 ? 'snow' : 'storm';
const CLOUD = '<path d="M5.8 13.2h8.6a3 3 0 00.2-6 4.6 4.6 0 00-8.9-.9 3.5 3.5 0 00.1 6.9z" fill="rgba(255,255,255,.92)"/>';
const WXI = {
  clear: '<circle cx="10" cy="10" r="3.6" fill="#ffd36b"/><path d="M10 2.6v2M10 15.4v2M2.6 10h2M15.4 10h2M4.8 4.8l1.4 1.4M13.8 13.8l1.4 1.4M4.8 15.2l1.4-1.4M13.8 6.2l1.4-1.4" stroke="#ffd36b" stroke-width="1.5" stroke-linecap="round"/>',
  part: '<circle cx="7" cy="7" r="3.1" fill="#ffd36b"/><g transform="translate(1.5 2.2) scale(.92)">' + CLOUD + '</g>',
  cloud: CLOUD,
  fog: '<path d="M3.5 7h13M2.5 10.5h15M4.5 14h11" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>',
  drizzle: '<g transform="translate(0 -2)">' + CLOUD + '</g><path d="M7.5 14.6v1.6M11 14.6v1.6M14.2 14.6v1.6" stroke="#8fc2ff" stroke-width="1.5" stroke-linecap="round"/>',
  rain: '<g transform="translate(0 -2)">' + CLOUD + '</g><path d="M7 14.5l-1 2.6M10.5 14.5l-1 2.6M14 14.5l-1 2.6" stroke="#8fc2ff" stroke-width="1.5" stroke-linecap="round"/>',
  snow: '<g transform="translate(0 -2)">' + CLOUD + '</g><g fill="#fff"><circle cx="6.6" cy="15.6" r="1.15"/><circle cx="10.2" cy="17.2" r="1.15"/><circle cx="13.8" cy="15.6" r="1.15"/></g>',
  storm: '<g transform="translate(0 -2)">' + CLOUD + '</g><path d="M10.6 12.6l-2 3.4h2.4l-1.6 3" stroke="#ffd36b" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
};
const wxSvg = c => `<svg viewBox="0 0 20 20" aria-hidden="true">${WXI[wxKind(c)]}</svg>`;
const snowingNow = () => !!STATUS && ['snow'].includes(wxKind(STATUS.weather.top.code));
function todayHours(s) { return (s.days[0] && s.days[0].hours) || s.hours; }
function renderCard() {
  if (!STATUS) { $('#info').style.display = 'none'; return; }
  const s = ST(), w = STATUS.weather;
  $('#info').classList.toggle('open', s.open);
  $('#ist').textContent = s.open ? `${t('openToday')} ${todayHours(s)}` : t('closedToday');
  $('#iwx').innerHTML = wxSvg(w.top.code); $('#itemp').textContent = fmtT(w.top.t);
  $('#isub').textContent = `${t('summit')} · ${t('wx')[wxKind(w.top.code)]}`;
  $('#info').setAttribute('aria-label', `${t('wTitle')}: ${$('#ist').textContent}, ${t('summit')} ${fmtT(w.top.t)}`);
}
function fillStatus() {
  const s = ST(), w = STATUS.weather;
  $('#wcap').textContent = `${t('wTitle')} · ${t('asOf')} ${stamp(STATUS.updated)}`;
  $('#wtitle').textContent = s.open ? `${t('openToday')} ${todayHours(s)}` : t('closedToday');
  $('#wsample').textContent = showSample ? t('sampleL') : ''; $('#wsample').style.display = showSample ? '' : 'none';
  $('#wdays').innerHTML = s.days.map((d, i) => `<span class="${d.open ? 'on' : ''}"><b>${t('days')[i]}</b>${d.open ? (d.hours || s.hours) : t('closedD')}</span>`).join('');
  $('#wtiles').innerHTML = tile(fmtT(w.top.t), '', `${t('summit')} ${fmt(TOPH)} m`) + tile(fmtT(w.base.t), '', `${t('base')} ${fmt(BOTH)} m`)
    + tile(fmt(w.wind), 'km/h', `${t('wind')} · ${t('gust')} ${fmt(w.gust)}`) + tile(fmt(w.snowDepth), 'cm', t('snowM'));
  $('#wfc').innerHTML = w.days.map((d, i) => `<div><b>${t('days')[i]}</b>${wxSvg(d.code)}<span class="num">${fmtT(d.tmax)} / ${fmtT(d.tmin)}</span><small>${d.snow >= 0.1 ? `${t('fall')} ${fmtCm(d.snow)}` : t('wx')[wxKind(d.code)]}</small></div>`).join('');
  const chip = (badge, on, txt) => `<span class="${on ? 'on' : ''}">${badge}${txt}</span>`;
  $('#wrunsT').textContent = t('runsT'); $('#wliftsT').textContent = t('liftsT');
  $('#wruns').innerHTML = MAP.pistes.map(p => { const q = s.pistes[p.id] || {}; return chip(`<i class="badge" style="background:${COL[p.diff].d}">${p.ref}</i>`, q.open, q.open ? (q.snow ? q.snow + ' cm' : t('pOpen')) : t('pClosed')); }).join('');
  $('#wlifts').innerHTML = MAP.lifts.map(L => { const q = s.lifts[L.ref] || {}; return chip(`<i class="lbadge">${L.ref}</i>`, q.open, q.open ? t('lOpen') : t('lClosed')); }).join('');
  $('#wtoggle').textContent = showSample ? t('realB') : t('sampleB');
  $('#wcams').innerHTML = `${t('camsB')} <span aria-hidden="true">↗</span>`; $('#wnote').textContent = t('stNote');
}
function statusChip(open, snowCm, isLift) {
  const s = ST(); if (!s) return '';
  if (!s.open) return `<span class="no">${t('stOff')}</span>`;
  return open ? `<span class="ok">${t('days')[0]}: ${isLift ? t('lOpen') : t('pOpen')}${snowCm ? ' · ' + snowCm + ' cm' : ''}</span>` : `<span class="no">${t('days')[0]}: ${isLift ? t('lClosed') : t('pClosed')}</span>`;
}
function openStatus() { if (!STATUS) return; clearSel(); closeSheets(); renderList(); fillStatus(); openSheet('#wsheet'); setHash('warunki'); }
function markLabels() {   // closed pistes and lifts grey; in beginner mode the other badges step aside
  for (const L of labels) {
    if (!L.data) continue;
    if (L.data.piste) { const p = MAP.pistes.find(x => x.id === L.data.piste); L.e.classList.toggle('shut', pisteShut(p)); L.off = easyOnly && !isEasy(p) && selected !== p.id; }
    else if (L.data.lift) { const Lf = MAP.lifts.find(x => x.ref === L.data.lift); L.e.classList.toggle('shut', liftShut(Lf)); L.off = easyOnly && !EASY_LIFTS.has(Lf.ref) && selLift !== Lf.ref && !(route && route.L === Lf); }
  }
  dirty = true;
}
function refreshStatus() {
  renderCard(); stylePistes(selected); styleLifts(route ? route.L.ref : selLift); markLabels(); renderList();
  if (selected && $('#sheet').classList.contains('on')) fillSheet(MAP.pistes.find(p => p.id === selected));
  if (selLift && $('#lsheet').classList.contains('on')) fillLift(MAP.lifts.find(L => L.ref === selLift));
  if ($('#wsheet').classList.contains('on')) fillStatus();
}
$('#info').onclick = openStatus;
$('#wx').onclick = closeAll;
$('#wtoggle').onclick = () => { showSample = !showSample; refreshStatus(); };

// ================= beginner mode and the way from the car park to a piste =================
const LIFT_SPD = { chair: 2.3, platter: 3, rope: 1.5, carpet: 0.6 };   // m/s, for "about N minutes"
function liftForPiste(p) {   // the lift whose top station is at the start of the piste
  if (p.lift) return MAP.lifts.find(L => L.ref === p.lift) || null;
  const s0 = p.ride[0]; let best = null, bd = 90;
  for (const L of MAP.lifts) { const e = L.pts[L.pts.length - 1], d = Math.hypot(e[0] - s0[0], e[2] - s0[2]); if (d < bd) { bd = d; best = L; } }
  return best;
}
function liftChain(p) {   // lifts from the ticket office to the start: on a two-stage station the base lift comes first
  const L = liftForPiste(p); if (!L) return [];
  const ch = [L], dk = q => kasa ? Math.hypot(q[0] - kasa.p[0], q[2] - kasa.p[2]) : 0;
  for (let k = 0; k < 3 && kasa; k++) {
    const b = ch[0].pts[0]; if (dk(b) < 250) break;
    let best = null, bd = 120;
    for (const M of MAP.lifts) {
      if (ch.includes(M)) continue;
      const e = M.pts[M.pts.length - 1], d = Math.hypot(e[0] - b[0], e[2] - b[2]);
      if (d < bd && dk(M.pts[0]) < dk(b)) { bd = d; best = M; }
    }
    if (!best) break; ch.unshift(best);
  }
  return ch;
}
const EASY_LIFTS = new Set(MAP.pistes.filter(isEasy).flatMap(liftChain).map(L => L.ref));
function setEasy(on) {
  easyOnly = on; try { localStorage.setItem('c3d-easy', on ? '1' : '0'); } catch (e) {}
  stylePistes(selected); styleLifts(route ? route.L.ref : selLift); markLabels(); renderList();
}
let route = null;
const routeGrp = new THREE.Group(); scene.add(routeGrp); overlays.push(routeGrp);
function clearRoute() {
  if (!route) return; route = null;
  routeGrp.children.slice().forEach(o => { routeGrp.remove(o); o.geometry.dispose(); o.material.dispose(); const i = lineMats.indexOf(o.material); if (i >= 0) lineMats.splice(i, 1); });
  dirty = true;
}
function walkLine(pts) {   // dashed footpath laid on the terrain
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 4));
    for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n; out.push([x, hCore(x, z), z]); }
  }
  const e = pts[pts.length - 1]; out.push([e[0], hCore(e[0], e[2]), e[2]]);
  const ca = mkLine(out, '#ffffff', 7, 1.6); ca.renderOrder = 8;
  const da = mkLine(out, '#1a73e8', 3.6, 1.6); da.material.dashed = true; da.material.dashSize = 5; da.material.gapSize = 3.5; da.renderOrder = 9;
  routeGrp.add(ca, da);
}
function showRoute(p, from) {
  const ch = liftChain(p); if (!ch.length || !kasa) return;
  const L = ch[ch.length - 1], L0 = ch[0];
  from = from || (route && route.from) || 'pg';
  clearSel(); closeSheets();
  const park = POIS.find(q => q.id === from) || POIS.find(q => q.id === 'pg') || POIS.find(q => q.kind === 'parking') || kasa;
  const lb = L0.pts[0], le = L.pts[L.pts.length - 1], st = p.ride[0], glide = Math.hypot(le[0] - st[0], le[2] - st[2]);
  walkLine([park.p, kasa.p, lb]); if (glide > 40) walkLine([le, st]);
  for (let i = 1; i < ch.length; i++) { const e = ch[i - 1].pts[ch[i - 1].pts.length - 1], b0 = ch[i].pts[0]; if (Math.hypot(e[0] - b0[0], e[2] - b0[2]) > 20) walkLine([e, b0]); }
  route = { p, L, ch, from: park.id };
  selected = p.id; stylePistes(p.id); styleLifts(L.ref); markLabels(); renderList();
  const wm = d => Math.max(1, Math.round(d * 1.25 / 75));
  const m1 = wm(park.v.distanceTo(kasa.v)), m2 = wm(Math.hypot(kasa.p[0] - lb[0], kasa.p[2] - lb[2]));
  const mL = ch.map(M => Math.max(1, Math.round(M.length / (LIFT_SPD[M.kind] || 2.5) / 60))), m3 = mL.reduce((a, v) => a + v, 0);
  const b = $('#rbadge'); b.textContent = p.ref; badgeStyle(b, p.diff);
  $('#rkind').textContent = `${t('howT')} ${p.ref}`;
  $('#rtime').textContent = `≈ ${m1 + m2 + m3 + (glide > 40 ? 1 : 0)} min`; $('#rwhere').textContent = t('total');
  const pk = id => `<i class="ibadge" style="background:${ICON.parking.c}">${icon('parking')}</i>`;
  const parks = ['pg', 'pd'].filter(id => POIS.some(q => q.id === id));
  $('#rfrom').style.display = parks.length > 1 ? '' : 'none';
  $('#rfrom').innerHTML = `<span class="cap">${t('fromQ')}</span>` + parks.map(id => `<button data-from="${id}" aria-pressed="${id === park.id}">${pk(id)}${poiText(id).n}</button>`).join('');
  const li = (ic, h, s) => `<li>${ic}<span><b>${h}</b><small>${s}</small></span></li>`;
  $('#rsteps').innerHTML = li(pk(park.id), `${poiText(park.id).n} ${t('stPark')}`, `≈ ${m1} min ${t('walkS')}`)
    + li(`<i class="ibadge" style="background:${ICON.ticket.c}">${icon('ticket')}</i>`, `${t('stKasa')} ${L0.ref}`, `≈ ${m2} min ${t('walkS')}`)
    + ch.map((M, i) => li(`<i class="lbadge">${M.ref}</i>`, liftName(M), `${fmt(M.length)} m · +${fmt(M.rise)} m · ≈ ${mL[i]} min`)).join('')
    + (glide > 40 ? li('<i class="ibadge" style="background:#55606e">→</i>', t('stGlide'), `${fmt(glide)} m`) : '')
    + li(`<i class="badge" style="background:${COL[p.diff].d}">${p.ref}</i>`, `${t('stStart')} ${p.ref}`, `${fmt(p.top)} m ${t('alt2')}`);
  $('#rgo').innerHTML = `${t('rideAll')} <span aria-hidden="true">↗</span>`;
  openSheet('#rsheet'); setHash('trasa-' + p.id);
  frameBox([park.p, kasa.p, ...ch.flatMap(M => M.pts), ...p.segs.flat()], new THREE.Vector3(lb[0] - le[0], 0, lb[2] - le[2]).normalize(), 200);
}
$('#rfrom').addEventListener('click', e => { const b = e.target.closest('[data-from]'); if (b && route) showRoute(route.p, b.dataset.from); });
$('#rx').onclick = () => { const p = route && route.p; if (p) select(p.id, false); else closeAll(); };
$('#rgo').onclick = () => { if (!route) return; const r = route, ch = r.ch || [r.L]; clearRoute(); startLiftRide(ch[0], ch.length > 1 ? [...ch.slice(1), r.p] : r.p); };
$('#shw').onclick = () => { const p = MAP.pistes.find(x => x.id === selected); if (p) showRoute(p); };

// ================= links to a piste, lift or place (#trasa-4) =================
const POI_HASH = { kasa: 'kasa', pg: 'parking-gorny', pd: 'parking-dolny', pd2: 'parking-dolny-2', rent: 'szkoly-wypozyczalnie', wc: 'toaleta-gopr', bistro: 'bistro', peron: 'cafe-peron',
  topfood: 'jedzenie-na-szczycie', hotel: 'hotel', cam1: 'kamera-1', cam2: 'kamera-2', cam3: 'kamera-3', cam4: 'kamera-4', ...(SD && SD.poiHash) };
let curHash = '';
function setHash(h) {
  if (h === curHash) return; curHash = h;
  try { if (h) location.replace('#' + h); else if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}
function openHash(h) {
  let m;
  if (!h) return false;
  if ((m = /^trasa-([0-9a-z]+)$/.exec(h))) { const p = MAP.pistes.find(x => x.id === m[1]); if (p) { select(p.id); return true; } }
  if ((m = /^wyciag-([a-z0-9]+)$/.exec(h))) { const L = MAP.lifts.find(x => x.ref.toLowerCase() === m[1]); if (L) { showLift(L); return true; } }
  if (h === 'warunki') { openStatus(); return true; }
  const id = Object.keys(POI_HASH).find(k => POI_HASH[k] === h), p = id && POIS.find(q => q.id === id);
  if (p) { showPoi(p); return true; }
  return false;
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== curHash && mode === 'map') { curHash = h; if (!openHash(h)) closeAll(); } });
const ARTIFACT_URL = 'https://claude.ai/artifact/64jjAFUiPeVpVcdAjAcRv8';
function shareUrl() {
  let base = location.href.split('#')[0];
  try {   // inside the Claude viewer the page's own address is a sandbox: share the artifact link instead
    const anc = location.ancestorOrigins, top = anc && anc.length ? anc[anc.length - 1] : document.referrer;
    if (window.top !== window && /claude\.ai/.test(top || '')) base = ARTIFACT_URL;
  } catch (e) {}
  return base + (curHash ? '#' + curHash : '');
}
let toastT = 0;
function toast(html, ms = 2200) { const el = $('#toast'); el.innerHTML = html; el.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hide'), ms); }
async function copyLink() {
  const u = shareUrl();
  try { await navigator.clipboard.writeText(u); toast(t('copied')); }
  catch (e) { toast(`${t('copyAsk')}<input readonly value="${u.replace(/"/g, '&quot;')}">`, 9000); setTimeout(() => { const i = $('#toast input'); if (i) { i.focus(); i.select(); } }, 40); }
}
document.addEventListener('click', e => { if (e.target.closest('[data-share]')) copyLink(); });

// ================= compass =================
let headLast = 1e9, orbitFly = null;
function updateCompass() {
  const d = vtmp.copy(controls.target).sub(camera.position), h = Math.atan2(d.x, -d.z);
  if (Math.abs(h - headLast) > 0.003) { headLast = h; $('#cneedle').style.transform = `rotate(${(-h * 180 / Math.PI).toFixed(1)}deg)`; }
}
$('#compass').onclick = () => {   // turn the map north-up around the point you look at
  fly = null; const tg = controls.target.clone(), o = camera.position.clone().sub(tg);
  orbitFly = { tg, y: o.y, r: Math.hypot(o.x, o.z), a0: Math.atan2(o.x, o.z), s: 0 }; controls.enabled = false;
};

// ================= where am I (GPS → PUWG 1992 → map) =================
function toMap(lat, lon) {
  const a = 6378137, f = 1 / 298.257222101, n = f / (2 - f), A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64);
  const al = [0, n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240];
  const la = lat * Math.PI / 180, dl = (lon - 19) * Math.PI / 180, c = 2 * Math.sqrt(n) / (1 + n);
  const tt = Math.sinh(Math.atanh(Math.sin(la)) - c * Math.atanh(c * Math.sin(la)));
  const xi = Math.atan2(tt, Math.cos(dl)), eta = Math.atanh(Math.sin(dl) / Math.sqrt(1 + tt * tt));
  let E = eta, N = xi;
  for (let j = 1; j <= 3; j++) { E += al[j] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta); N += al[j] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta); }
  return { x: 500000 + 0.9993 * A * E - MAP.origin.E, z: MAP.origin.N - (-5300000 + 0.9993 * A * N) };
}
const meL = addLabel('me', '<i></i>', new THREE.Vector3(), null, 1e9); meL.off = true;
let me = null;
function meCard(title, text, demoBtn) {
  if (innerWidth < 760 && !$('#panel').classList.contains('min')) { $('#panel').classList.add('min'); applyOffset(); }
  $('#metitle').textContent = title; const box = $('#metext'); box.textContent = text;
  if (demoBtn) { const b = document.createElement('button'); b.className = 'mebtn'; b.textContent = t('meDemo'); b.onclick = meDemo; box.append(' ', b); }
  $('#mecard').classList.remove('hide');
}
function meStop() {
  if (me) { if (me.watch != null) navigator.geolocation.clearWatch(me.watch); clearInterval(me.timer); }
  me = null; meL.off = true; $('#mecard').classList.add('hide'); $('#locate').setAttribute('aria-pressed', 'false'); dirty = true;
}
function mePlace(x, z, acc, demo) {
  const y = hCore(x, z); meL.v.set(x, y + 1.5, z); meL.off = false;
  let pn = null, bd = 30;   // on a piste? (within 30 m of its line)
  for (const p of MAP.pistes) for (const q of p.ride) { const d = Math.hypot(q[0] - x, q[2] - z); if (d < bd) { bd = d; pn = p; } }
  const walk = Math.max(1, Math.round(Math.hypot(kasa.v.x - x, kasa.v.z - z) * 1.25 / 75));
  $('#metitle').textContent = t('meHere') + (demo ? ` · ${t('meDemoL')}` : '');
  $('#metext').textContent = [pn ? `${t('onP')} ${pn.ref}` : '', `${fmt(y)} m ${t('alt2')}`, `${t('toKasa')} ≈ ${walk} ${t('walkU')}`, acc ? `±${fmt(acc)} m` : ''].filter(Boolean).join(' · ');
  $('#mecard').classList.remove('hide'); dirty = true;
  if (!me.flown) {
    me.flown = true; closeSheets(); clearSel(); renderList(); setHash('');
    if (innerWidth < 760) $('#panel').classList.add('min');
    const tg = new THREE.Vector3(x, y, z), d = camera.position.clone().sub(controls.target).setY(0); if (d.lengthSq() < 1) d.set(0, 0, 1);
    flyTo(tg.clone().add(d.normalize().multiplyScalar(320)).add(new THREE.Vector3(0, 280, 0)), tg, 1.3);
  }
}
function meDemo() {   // a skier going down piste 1, one position a second, as a phone would report it
  meStop(); me = { demo: true, flown: false }; $('#locate').setAttribute('aria-pressed', 'true');
  const p = MAP.pistes.find(q => q.id === '1') || MAP.pistes[0], i0 = Math.floor(p.ride.length * 0.22); let i = i0;
  const step = () => { const q = p.ride[i]; mePlace(q[0], q[2], 6, true); i += 2; if (i > p.ride.length * 0.8) i = i0; };
  step(); me.timer = setInterval(step, 1000);
}
function meStart() {
  if (me) { meStop(); return; }   // second tap switches it off
  me = { flown: false }; $('#locate').setAttribute('aria-pressed', 'true');
  const fp = document.featurePolicy || document.permissionsPolicy;
  const blocked = !navigator.geolocation || !window.isSecureContext || (fp && fp.allowsFeature && !fp.allowsFeature('geolocation'));
  if (blocked) { meCard(t('me'), t('meNo'), true); return; }
  meCard(t('me'), t('meWait'), false);
  me.watch = navigator.geolocation.watchPosition(pos => {
    if (!me || me.demo) return;
    const c = toMap(pos.coords.latitude, pos.coords.longitude);
    if (Math.abs(c.x) > H - 20 || Math.abs(c.z) > H - 20) {
      const km = Math.hypot(c.x, c.z) / 1000; meL.off = true; dirty = true;
      meCard(t('me'), t('meFar').replace('{d}', km < 10 ? dec(km.toFixed(1)) : fmt(km)), true); return;
    }
    mePlace(c.x, c.z, pos.coords.accuracy, false);
  }, err => { if (me && !me.demo) meCard(t('me'), err.code === 1 ? t('meDen') : t('meNo'), true); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
$('#locate').onclick = meStart;
$('#mex').onclick = meStop;

// ================= view: time of day, snowfall, full screen =================
const MOODS = {
  day: { sc: '#fff0dc', si: 2.35, hs: '#b9d1f2', hg: '#8a96aa', hi: 1.28, top: '#4f86cf', hor: '#dbe4ec', fog: '#dbe4ec', fd: 0.000105, ex: 1.0, n: 0, el: MAP.sun.el, st: 0, gl: 1, dc: '#fff0d8', dk: 3, sl: 1 },
  eve: { sc: '#ffab70', si: 1.75, hs: '#a7b2d8', hg: '#7c6c78', hi: 0.9, top: '#2d4887', hor: '#efae86', fog: '#d9b6a2', fd: 0.00012, ex: 1.0, n: 0.5, el: 6, st: 0, gl: 0.45, dc: '#ffc07a', dk: 2.2, sl: 0.85 },
  night: { sc: '#a9bcff', si: 0.95, hs: '#4d64a0', hg: '#111a2e', hi: 0.8, top: '#02060e', hor: '#18284a', fog: '#132042', fd: 0.00013, ex: 1.2, n: 1, el: 34, st: 1, gl: 0, dc: '#dfe8ff', dk: 1.1, sl: 0.45 },
};
const _ca = new THREE.Color(), _cb = new THREE.Color();
function applyMood(a, b, k) {
  const L = (x, y) => x + (y - x) * k, C = (x, y, out) => out.copy(_ca.set(x)).lerp(_cb.set(y), k);
  C(a.sc, b.sc, sun.color); sun.intensity = L(a.si, b.si); C(a.hs, b.hs, hemi.color); C(a.hg, b.hg, hemi.groundColor); hemi.intensity = L(a.hi, b.hi);
  C(a.top, b.top, skyU.top.value); C(a.hor, b.hor, skyU.hor.value); C(a.fog, b.fog, scene.fog.color); scene.fog.density = L(a.fd, b.fd);
  C(a.dc, b.dc, skyU.sunC.value); skyU.disc.value = L(a.dk, b.dk); skyU.stars.value = L(a.st, b.st);
  const e2 = THREE.MathUtils.degToRad(L(a.el, b.el)); skySun.set(Math.sin(az) * Math.cos(e2), Math.sin(e2), -Math.cos(az) * Math.cos(e2));
  renderer.toneMappingExposure = L(a.ex, b.ex); NIGHT.value = L(a.n, b.n); GLIT.value = L(a.gl, b.gl); SNOWU.uL.value = L(a.sl, b.sl);
  NIGHTOBJ.forEach(o => o.visible = NIGHT.value > 0.01);
}
let moodName = 'day', moodTw = null;
function setMood(m, instant) {
  if (!MOODS[m]) m = 'day';
  if (moodTw) { applyMood(moodTw.a, moodTw.b, 1); moodTw = null; }
  const from = MOODS[moodName]; moodName = m;
  try { localStorage.setItem('c3d-mood', m); } catch (e) {}
  document.querySelectorAll('#mood button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.documentElement.dataset.mood = m;
  if (instant || RM) applyMood(MOODS[m], MOODS[m], 1); else moodTw = { a: from, b: MOODS[m], s: 0 };
  if (m === 'night' && !instant) toast(t('nightL'), 3200);
  dirty = true;
}
function setSnow(on, save) {
  snow.visible = !!on && !RM; $('#snowt').setAttribute('aria-checked', snow.visible);
  if (save) try { localStorage.setItem('c3d-snow', on ? '1' : '0'); } catch (e) {}
  dirty = true;
}
$('#viewb').onclick = () => { const h = !$('#viewmenu').classList.contains('hide'); $('#viewmenu').classList.toggle('hide', h); $('#viewb').setAttribute('aria-expanded', !h); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('#viewmenu,#viewb')) { $('#viewmenu').classList.add('hide'); $('#viewb').setAttribute('aria-expanded', 'false'); } });
$('#mood').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMood(b.dataset.m); });
$('#snowt').onclick = () => setSnow(!snow.visible, true);
if (!document.fullscreenEnabled) $('#fullt').style.display = 'none';
const fsMark = () => $('#fullt').setAttribute('aria-checked', !!document.fullscreenElement);
$('#fullt').onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {} fsMark(); setTimeout(fsMark, 400); };
document.addEventListener('fullscreenchange', fsMark);

// tap picking: map markers first, then the nearest piste or lift line on screen
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; if ((fly || orbitFly) && mode === 'map') { fly = null; orbitFly = null; controls.enabled = true; } hint(false); });
canvas.addEventListener('pointermove', e => { if (down && innerWidth < 760 && mode === 'map' && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12 && !$('#panel').classList.contains('min')) { $('#panel').classList.add('min'); applyOffset(); } });
canvas.addEventListener('pointerup', e => {
  if (!down || mode !== 'map') return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
  if (moved > 8 || dt > 450) return;
  const touch = e.pointerType === 'touch';
  // markers (service icons sit above their point, lift letters and piste badges on it)
  let mk = null, md = touch ? 26 : 18;
  for (const L of labels) {
    if (!L.vis || !L.data) continue;
    const cy = L.data.poi ? L.y - 20 : L.y, d = Math.hypot(L.x - e.clientX, cy - e.clientY);
    if (d < md) { md = d; mk = L.data; }
  }
  if (mk) { if (mk.poi) showPoi(POIS.find(p => p.id === mk.poi)); else if (mk.lift) showLift(MAP.lifts.find(L => L.ref === mk.lift)); else select(mk.piste); return; }
  const w = innerWidth, h = innerHeight, tol = touch ? 30 : 18;
  let best = { d: tol, piste: null, lift: null };
  const test = (x, y, z, o) => { vtmp.set(x, y, z).project(camera); if (vtmp.z > 1 || vtmp.z < -1) return; const d = Math.hypot((vtmp.x + 1) / 2 * w - e.clientX, (1 - vtmp.y) / 2 * h - e.clientY); if (d < best.d) best = { d, ...o }; };
  for (const p of MAP.pistes) for (const seg of p.segs) for (let i = 0; i < seg.length; i += 2) test(seg[i][0], seg[i][1] + 2.2, seg[i][2], { piste: p.id, lift: null });
  for (const lp of liftPick) for (const v of lp.pts) test(v.x, v.y, v.z, { lift: lp.L, piste: null });
  if (best.piste) select(best.piste); else if (best.lift) showLift(best.lift); else if (selected || selLift || selPoi) closeAll();
});
addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'ride') exitRide(); else if (!$('#viewmenu').classList.contains('hide')) $('#viewmenu').classList.add('hide'); else closeAll(); } });

// ---------------- ride: down a piste, or up a lift ----------------
let ride = null, doneInfo = null, speedMul = 2;
const SPEEDS = [1, 2, 4];
function resample(pts, step) {   // [Vector3] -> evenly spaced points along the polyline
  const out = [pts[0].clone()]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = a.distanceTo(b);
    while (acc + step <= d) { acc += step; out.push(a.clone().lerp(b, acc / d)); }
    acc -= d;
  }
  out.push(pts[pts.length - 1].clone()); return out;
}
function setupMini(route, diffColor, badgeHtml, badgeBg, name) {
  const a = route[0], b = route[route.length - 1], ang = Math.atan2(b.z - a.z, b.x - a.x), rot = Math.PI / 2 - ang;
  const P = route.filter((_, i) => i % 4 === 0 || i === route.length - 1).map(v => { const x = v.x - a.x, z = v.z - a.z; return [x * Math.cos(rot) - z * Math.sin(rot), x * Math.sin(rot) + z * Math.cos(rot)]; });
  const xs = P.map(q => q[0]), ys = P.map(q => q[1]), mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys);
  const sc = Math.min(70 / Math.max(1, mxx - mnx), 92 / Math.max(1, mxy - mny));
  ride.mm = P.map(q => [40 + (q[0] - (mnx + mxx) / 2) * sc, 6 + (q[1] - mny) * sc]);
  $('#msvg').setAttribute('viewBox', '0 0 80 104');
  $('#msvg').innerHTML = `<path d="${ride.mm.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('')}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/><path id="mdone" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle id="mdot" r="3.6" fill="#fff" stroke="${diffColor}" stroke-width="2"/>`;
  const mb = $('#mbadge'); mb.textContent = badgeHtml; mb.style.background = badgeBg; mb.style.borderRadius = ride.lift ? '4px' : '50%'; $('#mname').textContent = name;
}
function beginRide(startPos, look) {
  $('#rspeed').textContent = speedMul + '×'; setPause(false);
  camera.near = 0.4; camera.updateProjectionMatrix();
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: startPos, t1: look, d: RM ? 0.01 : 1.8, s: 0, arc: true, done: () => { ride.run = true; ride.q.copy(camera.quaternion); } };
  controls.enabled = false;
  updateTreeLOD(true); updateHud();
}
function startRide(p, fromXZ) {
  closeSheets(); doneInfo = null;
  mode = 'ride'; setUI();
  // ski sections are smoothed curves; the lift C section (piste 4) follows the lift line on the ground
  const R = p.ride.map(q => new THREE.Vector3(q[0], 0, q[2])), parts = [];
  const tw = p.tow && p.tow.length ? p.tow[0] : null;
  if (tw) parts.push([R.slice(0, tw[0]), 0], [R.slice(tw[0], tw[1] + 1), 1], [R.slice(tw[1] + 1), 0]); else parts.push([R, 0]);
  const route = [], flag = [];
  for (const [pts, f] of parts) {
    if (pts.length < 2) continue;
    const seg = f ? resample(pts, 1) : new THREE.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(Math.max(4, Math.round(new THREE.CatmullRomCurve3(pts, false, 'centripetal').getLength())));
    seg.forEach(v => { route.push(new THREE.Vector3(v.x, hCore(v.x, v.z), v.z)); flag.push(f); });
  }
  for (let k = 0; k < 2; k++) for (let i = 1; i < route.length - 1; i++) route[i].y = (route[i - 1].y + route[i].y * 2 + route[i + 1].y) / 4;
  const dist = [0]; for (let i = 1; i < route.length; i++) dist.push(dist[i - 1] + route[i].distanceTo(route[i - 1]));
  let s0 = 7;   // a few metres below the start gate, clear of the station
  if (fromXZ) { let bd = 1e9; route.forEach((v, i) => { const d = Math.hypot(v.x - fromXZ.x, v.z - fromXZ.z); if (d < bd && !flag[i]) { bd = d; s0 = i + 3; } }); }
  s0 = Math.min(route.length - 20, s0);
  ride = { p, route, flag, dist, s: s0, s0, v: 8, run: false, paused: false, q: new THREE.Quaternion(), roll: 0, yaw: null };
  setupMini(route, COL[p.diff].d, p.ref, COL[p.diff].d, pName(p));
  $('#hspdl').textContent = t('speed');
  const startPos = pointAt(s0, new THREE.Vector3()).add(new THREE.Vector3(0, 1.7, 0));
  beginRide(startPos, pointAt(s0 + 24, new THREE.Vector3()).add(new THREE.Vector3(0, 0.8, 0)));
}
function startLiftRide(L, then) {
  closeSheets(); doneInfo = null;
  mode = 'ride'; setUI();
  const o = liftObjs[L.ref], chair = L.kind === 'chair';
  let pts;
  if (chair) pts = o.cable.map(v => v.clone().addScaledVector(o.side, 2.3).add(new THREE.Vector3(0, -1.5, 0)));   // seated on a chair, eyes 1.5 m under the cable
  else pts = o.g.map(v => v.clone().addScaledVector(o.side, L.kind === 'platter' ? 0.9 : 1.2));
  let route = resample(pts, 1);
  if (!chair) route = route.map(v => new THREE.Vector3(v.x, hCore(v.x, v.z), v.z));
  const dist = [0]; for (let i = 1; i < route.length; i++) dist.push(dist[i - 1] + route[i].distanceTo(route[i - 1]));
  const s0 = chair ? 16 : 4;
  route.length = Math.max(s0 + 20, route.length - (chair ? 14 : 3));
  ride = { lift: L, chair, route, flag: route.map(() => 0), dist, s: s0, s0, v: chair ? 12 : 7, run: false, paused: false, q: new THREE.Quaternion(), roll: 0, then: then || null };
  setupMini(route, '#2b2f37', L.ref, '#2b2f37', `${t('liftOf')} ${L.ref}`);
  $('#hspdl').textContent = t('up');
  const eye = chair ? 0 : 1.6;
  const startPos = pointAt(s0, new THREE.Vector3()).add(new THREE.Vector3(0, eye, 0));
  beginRide(startPos, pointAt(s0 + 30, new THREE.Vector3()).add(new THREE.Vector3(0, eye - 2, 0)));
}
function pointAt(s, out) {
  const r = ride.route, i = Math.min(r.length - 2, Math.max(0, Math.floor(s))), f = Math.min(1, Math.max(0, s - i));
  return out.copy(r[i]).lerp(r[i + 1], f);
}
function updateHud() {
  const i = Math.min(ride.route.length - 1, Math.floor(ride.s));
  $('#halt').textContent = fmt(ride.lift ? hCore(ride.route[i].x, ride.route[i].z) : ride.route[i].y) + ' m';
  $('#hdist').textContent = fmt(ride.dist[i] - ride.dist[ride.s0 | 0]) + ' m';
  $('#hspd').textContent = ride.lift ? '+' + fmt(ride.route[i].y - ride.route[ride.s0 | 0].y) : fmt(ride.v * 3.6);
  if (!ride.lift) $('#mname').textContent = pName(ride.p) + (ride.flag[i] ? ' · ' + t('towing') : '');
  const k = Math.min(ride.mm.length - 1, Math.round(i / 4)), q = ride.mm[k];
  $('#mdot').setAttribute('cx', q[0]); $('#mdot').setAttribute('cy', q[1]);
  $('#mdone').setAttribute('d', ride.mm.slice(0, k + 1).map((v, j) => (j ? 'L' : 'M') + v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(''));
}
const P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), P3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), QR = new THREE.Quaternion(), ZA = new THREE.Vector3(0, 0, 1);
let hudT = 0, baseFov = 52;
function stepRide(dt) {
  if (!ride.run || ride.paused) return false;
  const n = ride.route.length - 1, i = Math.min(n - 1, Math.floor(ride.s)), towing = ride.flag[i];
  if (ride.lift) ride.v = ride.chair ? 12 : 7;
  else if (towing) ride.v += (6 - ride.v) * Math.min(1, dt * 2.5);
  else {
    const j = Math.min(n, i + 10), grad = Math.max(0, (ride.route[i].y - ride.route[j].y) / Math.max(1, ride.dist[j] - ride.dist[i]));
    const vt = Math.min(24, Math.max(11, 11 + 50 * grad));   // 40–86 km/h, steeper = faster
    ride.v += (vt - ride.v) * Math.min(1, dt * 1.4);
  }
  ride.s += ride.v * dt * speedMul;
  if (ride.s >= n) { ride.s = n; ride.run = false; finishRide(); }
  const eye = ride.lift ? (ride.chair ? 0 : 1.6) : 1.7;
  pointAt(ride.s, P1).y += eye;
  const ahead = Math.min(n, ride.s + (ride.lift ? 30 : 18 + ride.v * speedMul * 0.35));
  pointAt(ahead, P2); P2.y += ride.lift ? eye - (ride.chair ? 4 : 1.2) : 0.9;
  camera.position.copy(P1);
  M4.lookAt(P1, P2, camera.up); Q.setFromRotationMatrix(M4);
  // lean into the turns: heading change over the next stretch, scaled by speed
  if (!ride.lift && !towing) {
    pointAt(Math.min(n, ride.s + 8), P3); const h1 = Math.atan2(P3.x - P1.x, P3.z - P1.z), h2 = Math.atan2(P2.x - P3.x, P2.z - P3.z);
    let dh = h2 - h1; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const target = THREE.MathUtils.clamp(dh * 0.9, -0.12, 0.12);
    ride.roll += (target - ride.roll) * Math.min(1, dt * 3);
  } else ride.roll *= Math.max(0, 1 - dt * 3);
  QR.setFromAxisAngle(ZA, ride.roll); Q.multiply(QR);
  ride.q.slerp(Q, 1 - Math.exp(-dt * (ride.lift ? 3 : 5))); camera.quaternion.copy(ride.q);
  // a wider view as the speed builds
  const fov = baseFov + (ride.lift ? 0 : THREE.MathUtils.clamp((ride.v * speedMul - 20) / 30, 0, 1) * 9);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix(); }
  hudT += dt; if (hudT > 0.08) { hudT = 0; updateHud(); }
  return true;
}
function setPause(on) {
  if (!ride) return; ride.paused = on;
  $('#rpause').innerHTML = on ? '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 2l9 5-9 5z" fill="#fff"/></svg>' : '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M3.5 2v10M10.5 2v10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
// what to do at the end: lifts lead to pistes, pistes lead back to a lift
function liftAtBottom(p) {   // the lift that climbs highest from where the piste ends
  const e = p.ride[p.ride.length - 1];
  return MAP.lifts.filter(L => Math.hypot(L.pts[0][0] - e[0], L.pts[0][2] - e[2]) < 70).sort((a, b) => b.rise - a.rise)[0] || null;
}
function pistesFromTop(L) {
  const top = L.pts[L.pts.length - 1], out = [];
  for (const p of MAP.pistes) {
    let bd = 1e9; p.ride.forEach(q => { const d = Math.hypot(q[0] - top[0], q[2] - top[2]); if (d < bd) bd = d; });
    if (bd < 45) out.push(p);
  }
  return out.length ? out : MAP.pistes.filter(p => p.lift === L.ref);
}
function fillDone(info) {
  const b = $('#dbadge');
  if (info.lift) {
    const L = info.lift, top = L.pts[L.pts.length - 1];
    b.textContent = L.ref; b.style.background = '#2b2f37'; b.style.borderRadius = '7px';
    $('#dtitle').textContent = t('atTop'); $('#dname').textContent = `${t('liftOf')} ${L.ref}`; $('#dfrom').textContent = liftName(L);
    $('#dcheck').textContent = `✓ ${fmt(L.pts[0][1])} → ${fmt(top[1])} m`;
    $('#dtiles').innerHTML = tile(fmt(L.length), 'm', t('liftLen')) + tile(fmt(L.rise), 'm', t('rise')) + tile(fmt(top[1]), 'm', t('alt'));
    const ps = pistesFromTop(L);
    $('#dpickw').style.display = ps.length ? '' : 'none'; $('#dpickt').textContent = t('pick');
    $('#dpick').innerHTML = ps.map(p => `<button data-p="${p.id}"><span class="badge" style="background:${COL[p.diff].d}">${p.ref}</span>${pName(p)}</button>`).join('');
    $('#dagain').innerHTML = '↻ ' + t('again'); $('#dlift').style.display = 'none';
  } else {
    const p = info.p; b.textContent = p.ref; badgeStyle(b, p.diff); b.style.borderRadius = '50%';
    $('#dtitle').textContent = t('done'); $('#dname').textContent = pName(p); $('#dfrom').textContent = t('from');
    $('#dcheck').textContent = `✓ ${fmt(p.top)} → ${fmt(p.bottom)} m`;
    $('#dtiles').innerHTML = tile(fmt(info.dist || p.off), 'm', t('dist')) + tile(fmt(p.drop), 'm', t('drop')) + tile(fmt(p.bottom), 'm', t('finish'));
    $('#dpickw').style.display = 'none';
    $('#dagain').innerHTML = '↻ ' + t('again');
    const L = liftAtBottom(p); info.next = L;
    $('#dlift').style.display = L ? '' : 'none'; if (L) $('#dlift').textContent = `↗ ${t('liftBack')} ${L.ref}`;
  }
  $('#dchange').textContent = t('change'); $('#dmenu').textContent = t('menu');
}
function finishRide() {
  if (ride.lift && ride.then) {   // "ride the whole way": from the top station straight down the chosen piste
    const r = ride, top = r.lift.pts[r.lift.pts.length - 1];
    const nx = Array.isArray(r.then) ? r.then[0] : r.then, rest = Array.isArray(r.then) ? r.then.slice(1) : [];
    if (nx && 'cab' in nx) { setTimeout(() => { if (ride === r) startLiftRide(nx, rest.length > 1 ? rest : rest[0]); }, 600); return; }   // next lift of the chain
    setTimeout(() => { if (ride === r) startRide(nx, { x: top[0], z: top[2] }); }, 600); return;
  }
  doneInfo = ride.lift ? { lift: ride.lift } : { p: ride.p, dist: ride.dist[ride.dist.length - 1] - ride.dist[ride.s0 | 0] };
  updateHud(); fillDone(doneInfo); $('#dsheet').classList.add('on');
  // turn to the view: from the top of a lift look down the valley, at the end of a piste look back up the slope
  const r = ride, look = new THREE.Vector3();
  if (r.lift) { const b = r.lift.pts[0]; look.set(b[0], b[1] - 60, b[2]); }
  else look.copy(r.route[Math.max(0, Math.min(r.route.length - 1, Math.round(r.s0) + 40))]);
  const fwd = new THREE.Vector3(0, 0, -30).applyQuaternion(camera.quaternion).add(camera.position);
  const p1 = camera.position.clone();
  if (!r.lift) { const h = look.clone().sub(p1).setY(0).normalize(); p1.addScaledVector(h, 16); }   // step up the slope, clear of the huts at the bottom
  p1.y = hCore(p1.x, p1.z) + (r.lift ? 10 : 9);
  fly = { p0: camera.position.clone(), t0: fwd, p1, t1: look, d: RM ? 0.01 : 2.4, s: 0, arc: false };
}
function exitRide(toWhat) {
  if (!ride) return;
  const r = ride; ride = null; doneInfo = null; mode = 'map'; closeSheets(); setUI();
  camera.near = 2; camera.fov = baseFov; camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0);
  // keep the current view direction, rebuild an orbit target ahead of the camera
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).setY(-0.35).normalize();
  controls.target.copy(camera.position).add(f.multiplyScalar(30));
  camera.position.y += 3;
  if (toWhat === 'back') { if (r.lift) showLift(r.lift); else select(r.p.id); }
  else { select(null, false); flyTo(HOME.pos, HOME.tgt, 1.5); }
  updateTreeLOD(true);
}
$('#sgo').onclick = () => { const p = MAP.pistes.find(x => x.id === selected); if (p) startRide(p); };
$('#lgo').onclick = () => { const L = MAP.lifts.find(x => x.ref === selLift); if (L) startLiftRide(L); };
$('#rexit').onclick = () => exitRide('back');
$('#rspeed').onclick = () => { speedMul = SPEEDS[(SPEEDS.indexOf(speedMul) + 1) % SPEEDS.length]; $('#rspeed').textContent = speedMul + '×'; };
$('#rpause').onclick = () => setPause(!ride.paused);
$('#dagain').onclick = () => { const r = ride; $('#dsheet').classList.remove('on'); if (r.lift) startLiftRide(r.lift); else startRide(r.p); };
$('#dlift').onclick = () => { const L = doneInfo && doneInfo.next; $('#dsheet').classList.remove('on'); if (L) startLiftRide(L); };
$('#dpick').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ride) return;
  const L = ride.lift, top = L.pts[L.pts.length - 1]; $('#dsheet').classList.remove('on');
  startRide(MAP.pistes.find(p => p.id === b.dataset.p), { x: top[0], z: top[2] });
});
$('#dchange').onclick = () => { exitRide(); tab = 'runs'; renderList(); $('#panel').classList.remove('min'); };
$('#dmenu').onclick = () => exitRide();
canvas.addEventListener('click', () => { if (mode === 'ride' && ride && ride.run) setPause(!ride.paused); });

function setUI() {
  const m = mode === 'map';
  overlays.forEach(o => o.visible = m);
  ['#panel', '#info', '#tools', '#attr'].forEach(s => $(s).classList.toggle('hide', !m));
  if (!m) { $('#viewmenu').classList.add('hide'); $('#mecard').classList.add('hide'); $('#toast').classList.add('hide'); }
  else if (me) $('#mecard').classList.remove('hide');
  $('#hud').classList.toggle('on', !m);
  controls.enabled = m;
  applyOffset();
}

// ---------------- loop ----------------
let dirty = true, last = performance.now(), lastAnim = 0, lastDraw = 0, ema = 16, slowT = 0, prevDrawn = false;
controls.addEventListener('change', () => dirty = true);
function onResize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  baseFov = innerHeight > innerWidth ? 52 : 40;
  if (!ride) camera.fov = baseFov;
  camera.updateProjectionMatrix();
  lineMats.forEach(m => m.resolution.set(innerWidth, innerHeight));
  const open = document.querySelector('.sheet.on'); viewOffset(open && mode === 'map' ? open.offsetHeight : 0);
  dirty = true;
}
addEventListener('resize', onResize); onResize();
function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = (now - last) / 1000, dt = Math.min(0.05, rawDt); last = now;
  if (document.hidden || window.__c3dPause) { prevDrawn = false; return; }
  let moved = false;
  if (fly) {
    fly.s += dt / fly.d; const k = ease(Math.min(1, fly.s));
    camera.position.lerpVectors(fly.p0, fly.p1, k);
    if (fly.arc) camera.position.y += Math.sin(k * Math.PI) * fly.p0.distanceTo(fly.p1) * 0.12;
    controls.target.lerpVectors(fly.t0, fly.t1, k);
    camera.lookAt(controls.target);
    moved = true;
    if (fly.s >= 1) { const d = fly.done; fly = null; if (mode === 'map') controls.enabled = true; d && d(); }
  } else if (orbitFly) {
    const o = orbitFly; o.s += dt / (RM ? 0.01 : 0.8); const k = ease(Math.min(1, o.s)), a = o.a0 * (1 - k);
    camera.position.set(o.tg.x + Math.sin(a) * o.r, o.tg.y + o.y, o.tg.z + Math.cos(a) * o.r); camera.lookAt(o.tg); moved = true;
    if (o.s >= 1) { orbitFly = null; controls.enabled = mode === 'map'; }
  } else if (mode === 'map') { moved = controls.update(); clampTarget(); }
  if (moodTw) { moodTw.s += dt / 1.4; const k = Math.min(1, moodTw.s); applyMood(moodTw.a, moodTw.b, ease(k)); if (k >= 1) moodTw = null; moved = true; }
  if (snow.visible) { SNOWU.uT.value += dt; SNOWU.uCam.value.copy(camera.position); moved = true; }
  if (mode === 'ride' && ride) moved = stepRide(dt) || moved;
  moved = stepOffset(dt) || moved;
  const active = moved || dirty;
  // one quiet frame a second keeps the graphics chip awake, so the first touch after a pause does not stall
  if (!moved && !dirty && now - lastDraw > 1000) dirty = true;
  // chairs keep moving when you are close enough to see them (at most 30 updates a second on their own)
  if (!RM && moversNear() && (moved || now - lastAnim > 33)) { animT += Math.min(0.1, (now - (lastAnim || now)) / 1000); lastAnim = now; updateMovers(!!ride); moved = true; }
  else if (!moversNear()) lastAnim = 0;
  if (moved || dirty) {
    updateTreeLOD(false);
    sky.position.copy(camera.position);
    PXS.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    renderer.render(scene, camera);
    placeLabels();
    if (mode === 'map') updateCompass();
    dirty = false;
    // too slow for this device? render fewer pixels (only steps down, never flickers back)
    if (active && prevDrawn && rawDt < 0.5) {
      ema = ema * 0.92 + rawDt * 1000 * 0.08;
      if (ema > 27) slowT += rawDt; else slowT = Math.max(0, slowT - rawDt * 0.5);
      if (slowT > 1.5 && dprLvl < DPR_LEVELS.length - 1) { dprLvl++; renderer.setPixelRatio(DPR_LEVELS[dprLvl]); renderer.setSize(innerWidth, innerHeight, false); slowT = 0; ema = 16; }
    }
    prevDrawn = active; lastDraw = now;
  } else prevDrawn = false;
}
applyLang();
updateTreeLOD(true);
try { renderer.compile(scene, camera); } catch (e) {}
// warm-up while the loader still covers the screen: draw every tree level once, so the GPU builds its pipelines now, not on the first touch
SPR.meshes.forEach(m => { m.count = 1; m.instanceMatrix.array.set(SPR.mat.subarray(0, 16)); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.needsUpdate = true; });
renderer.render(scene, camera); renderer.getContext().finish();
lodAll = -1; updateTreeLOD(true); renderer.render(scene, camera);
$('#load').style.opacity = 0; setTimeout(() => $('#load').remove(), 650);
setUI();
{ // remembered view; snow falls by itself when the forecast says it is snowing on the summit
  let m0 = 'day', s0 = null; try { m0 = localStorage.getItem('c3d-mood') || 'day'; s0 = localStorage.getItem('c3d-snow'); } catch (e) {}
  const qs = new URLSearchParams(location.search); if (qs.get('mood')) m0 = qs.get('mood'); if (qs.get('snow')) s0 = qs.get('snow');
  setMood(m0, true); setSnow(s0 != null ? s0 === '1' : snowingNow(), false);
}
refreshStatus();
if (!openHash(location.hash.slice(1))) hint(true);
// works offline on the station's own site (the Claude viewer does not allow it, so it is skipped there)
try { if (window.top === window && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
requestAnimationFrame(frame);
window.__c3d = { camera, controls, renderer, MAP, scene, core, outer, THREE, select, startRide, startLiftRide, showLift, showPoi, POIS, SPR, setMood, setSnow, showRoute, setEasy, openStatus, meDemo, toMap,
  get ride() { return ride; }, get dpr() { return renderer.getPixelRatio(); }, setTab: x => { tab = x; renderList(); } };
