/**
 * Localization catalogs for the Surnames List plugin UI.
 */
import {
  SUPPORTED_LOCALES,
  pluralCs,
  pluralEastSlavic,
  pluralPl,
  resolveLocale,
  type SupportedLocale,
} from 'wikitree-bridge';

export { SUPPORTED_LOCALES, resolveLocale, type SupportedLocale };

export interface SurnamesMessages {
  lang: SupportedLocale;
  title: string;
  paternal: string;
  maternal: string;
  loading: string;
  emptyNoRoot: string;
  emptyError: (id: string) => string;
  summary: (uniqueCount: number, knownAncestors: number) => string;
  genLabel: (gen: number) => string;
  uniqueSurnamesLabel: string;
  heading: (name: string) => string;
  focusHint: string;
  unknownSurname: string;
  settingsGenerations: string;
  settingsShowUnknowns: string;
}

const EN: SurnamesMessages = {
  lang: 'en',
  title: 'Ancestor Surnames',
  paternal: 'Paternal',
  maternal: 'Maternal',
  loading: 'Gathering ancestor surnames…',
  emptyNoRoot: 'Select a person to display their ancestor surnames.',
  emptyError: (id) => `Unable to load ancestors for profile ${id}.`,
  summary: (u, k) =>
    `${u} unique ${u === 1 ? 'surname' : 'surnames'} · ${k} known ${k === 1 ? 'profile' : 'profiles'}`,
  genLabel: (g) => (g === 0 ? 'Root' : `Gen ${g}`),
  uniqueSurnamesLabel: 'Unique surnames:',
  heading: (name) => `Ancestor Surnames for ${name}`,
  focusHint: 'Click to select · double-click to set as root',
  unknownSurname: 'Unknown surname',
  settingsGenerations: 'Ancestor generations',
  settingsShowUnknowns: 'Show unknown [?] placeholders',
};

const PL: SurnamesMessages = {
  lang: 'pl',
  title: 'Nazwiska przodków',
  paternal: 'Ze strony ojca',
  maternal: 'Ze strony matki',
  loading: 'Zbieranie nazwisk przodków…',
  emptyNoRoot: 'Wybierz osobę, aby wyświetlić nazwiska jej przodków.',
  emptyError: (id) => `Nie udało się wczytać przodków dla profilu ${id}.`,
  summary: (u, k) =>
    `${u} ${pluralPl(u, 'unikalne nazwisko', 'unikalne nazwiska', 'unikalnych nazwisk')} · ${k} ${pluralPl(k, 'znany profil', 'znane profile', 'znanych profili')}`,
  genLabel: (g) => (g === 0 ? 'Osoba główna' : `Pok. ${g}`),
  uniqueSurnamesLabel: 'Unikalne nazwiska:',
  heading: (name) => `Nazwiska przodków: ${name}`,
  focusHint: 'Kliknij, aby zaznaczyć · kliknij dwukrotnie, aby ustawić jako osobę główną',
  unknownSurname: 'Nieznane nazwisko',
  settingsGenerations: 'Pokolenia przodków',
  settingsShowUnknowns: 'Pokaż nieznane [?]',
};

export const CATALOG: Record<SupportedLocale, SurnamesMessages> = {
  bg: {
    lang: 'bg',
    title: 'Фамилии на предците',
    paternal: 'По бащина линия',
    maternal: 'По майчина линия',
    loading: 'Събиране на фамилиите на предците…',
    emptyNoRoot: 'Изберете лице, за да видите фамилиите на неговите предци.',
    emptyError: (id) => `Неуспешно зареждане на предците за профил ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'уникална фамилия' : 'уникални фамилии'} · ${k} ${k === 1 ? 'известен профил' : 'известни профила'}`,
    genLabel: (g) => (g === 0 ? 'Основно лице' : `Пок. ${g}`),
    uniqueSurnamesLabel: 'Уникални фамилии:',
    heading: (name) => `Фамилии на предците за ${name}`,
    focusHint: 'Щракнете за избор · двойно щракване за основно лице',
    unknownSurname: 'Неизвестна фамилия',
    settingsGenerations: 'Поколения предци',
    settingsShowUnknowns: 'Покажи неизвестни [?]',
  },
  cs: {
    lang: 'cs',
    title: 'Příjmení předků',
    paternal: 'Z otcovy strany',
    maternal: 'Z matčiny strany',
    loading: 'Načítání příjmení předků…',
    emptyNoRoot: 'Vyberte osobu pro zobrazení příjmení jejích předků.',
    emptyError: (id) => `Nepodařilo se načíst předky pro profil ${id}.`,
    summary: (u, k) =>
      `${u} ${pluralCs(u, 'jedinečné příjmení', 'jedinečná příjmení', 'jedinečných příjmení')} · ${k} ${pluralCs(k, 'známý profil', 'známé profily', 'známých profilů')}`,
    genLabel: (g) => (g === 0 ? 'Výchozí' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Jedinečná příjmení:',
    heading: (name) => `Příjmení předků: ${name}`,
    focusHint: 'Kliknutím vyberete · dvojklikem nastavíte jako výchozí osobu',
    unknownSurname: 'Neznámé příjmení',
    settingsGenerations: 'Generace předků',
    settingsShowUnknowns: 'Zobrazit neznámé [?]',
  },
  de: {
    lang: 'de',
    title: 'Nachnamen der Vorfahren',
    paternal: 'Väterlicherseits',
    maternal: 'Mütterlicherseits',
    loading: 'Nachnamen der Vorfahren werden gesammelt…',
    emptyNoRoot: 'Wählen Sie eine Person aus, um die Nachnamen ihrer Vorfahren anzuzeigen.',
    emptyError: (id) => `Vorfahren für Profil ${id} konnten nicht geladen werden.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'eindeutiger Nachname' : 'eindeutige Nachnamen'} · ${k} ${k === 1 ? 'bekanntes Profil' : 'bekannte Profile'}`,
    genLabel: (g) => (g === 0 ? 'Ausgang' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Eindeutige Nachnamen:',
    heading: (name) => `Nachnamen der Vorfahren von ${name}`,
    focusHint: 'Klicken zum Auswählen · Doppelklick als Ausgangsperson',
    unknownSurname: 'Unbekannter Nachname',
    settingsGenerations: 'Vorfahrengenerationen',
    settingsShowUnknowns: 'Unbekannte [?]-Platzhalter anzeigen',
  },
  en: EN,
  es: {
    lang: 'es',
    title: 'Apellidos de antepasados',
    paternal: 'Paterno',
    maternal: 'Materno',
    loading: 'Recopilando apellidos de antepasados…',
    emptyNoRoot: 'Seleccione una persona para mostrar los apellidos de sus antepasados.',
    emptyError: (id) => `No se pudieron cargar los antepasados del perfil ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'apellido único' : 'apellidos únicos'} · ${k} ${k === 1 ? 'perfil conocido' : 'perfiles conocidos'}`,
    genLabel: (g) => (g === 0 ? 'Raíz' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Apellidos únicos:',
    heading: (name) => `Apellidos de antepasados de ${name}`,
    focusHint: 'Clic para seleccionar · doble clic para fijar como raíz',
    unknownSurname: 'Apellido desconocido',
    settingsGenerations: 'Generaciones de antepasados',
    settingsShowUnknowns: 'Mostrar marcadores desconocidos [?]',
  },
  fi: {
    lang: 'fi',
    title: 'Esivanhempien sukunimet',
    paternal: 'Isän puolelta',
    maternal: 'Äidin puolelta',
    loading: 'Kerätään esivanhempien sukunimiä…',
    emptyNoRoot: 'Valitse henkilö nähdäksesi hänen esivanhempiensa sukunimet.',
    emptyError: (id) => `Esivanhempien lataaminen epäonnistui profiilille ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'eri sukunimi' : 'eri sukunimeä'} · ${k} ${k === 1 ? 'tunnettu profiili' : 'tunnettua profiilia'}`,
    genLabel: (g) => (g === 0 ? 'Päähenkilö' : `Sukup. ${g}`),
    uniqueSurnamesLabel: 'Eri sukunimet:',
    heading: (name) => `Esivanhempien sukunimet: ${name}`,
    focusHint: 'Valitse napsauttamalla · aseta päähenkilöksi kaksoisnapsauttamalla',
    unknownSurname: 'Tuntematon sukunimi',
    settingsGenerations: 'Esivanhempien sukupolvet',
    settingsShowUnknowns: 'Näytä tuntemattomat [?]',
  },
  fr: {
    lang: 'fr',
    title: 'Patronymes des ancêtres',
    paternal: 'Paternel',
    maternal: 'Maternel',
    loading: 'Collecte des patronymes des ancêtres…',
    emptyNoRoot: 'Sélectionnez une personne pour afficher les patronymes de ses ancêtres.',
    emptyError: (id) => `Impossible de charger les ancêtres pour le profil ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'patronyme unique' : 'patronymes uniques'} · ${k} ${k === 1 ? 'profil connu' : 'profils connus'}`,
    genLabel: (g) => (g === 0 ? 'Racine' : `Gén. ${g}`),
    uniqueSurnamesLabel: 'Patronymes uniques :',
    heading: (name) => `Patronymes des ancêtres de ${name}`,
    focusHint: 'Cliquer pour sélectionner · double-cliquer pour définir comme racine',
    unknownSurname: 'Patronyme inconnu',
    settingsGenerations: "Générations d'ancêtres",
    settingsShowUnknowns: 'Afficher les inconnus [?]',
  },
  hu: {
    lang: 'hu',
    title: 'Ősök vezetéknevei',
    paternal: 'Apai ág',
    maternal: 'Anyai ág',
    loading: 'Ősök vezetékneveinek gyűjtése…',
    emptyNoRoot: 'Válasszon ki egy személyt az ősei vezetékneveinek megjelenítéséhez.',
    emptyError: (id) => `Nem sikerült betölteni az ősöket a(z) ${id} profilhoz.`,
    summary: (u, k) => `${u} egyedi vezetéknév · ${k} ismert profil`,
    genLabel: (g) => (g === 0 ? 'Kiinduló' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Egyedi vezetéknevek:',
    heading: (name) => `Ősök vezetéknevei: ${name}`,
    focusHint: 'Kattintás a kijelöléshez · dupla kattintás a kiinduló személyhez',
    unknownSurname: 'Ismeretlen vezetéknév',
    settingsGenerations: 'Ősök generációi',
    settingsShowUnknowns: 'Ismeretlen [?] helyőrzők megjelenítése',
  },
  it: {
    lang: 'it',
    title: 'Cognomi degli antenati',
    paternal: 'Paterno',
    maternal: 'Materno',
    loading: 'Raccolta dei cognomi degli antenati…',
    emptyNoRoot: 'Seleziona una persona per visualizzare i cognomi dei suoi antenati.',
    emptyError: (id) => `Impossibile caricare gli antenati per il profilo ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'cognome unico' : 'cognomi unici'} · ${k} ${k === 1 ? 'profilo noto' : 'profili noti'}`,
    genLabel: (g) => (g === 0 ? 'Radice' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Cognomi unici:',
    heading: (name) => `Cognomi degli antenati di ${name}`,
    focusHint: 'Fai clic per selezionare · doppio clic per impostare come radice',
    unknownSurname: 'Cognome sconosciuto',
    settingsGenerations: 'Generazioni di antenati',
    settingsShowUnknowns: 'Mostra segnaposto sconosciuti [?]',
  },
  nl: {
    lang: 'nl',
    title: 'Achternamen van voorouders',
    paternal: 'Vaderszijde',
    maternal: 'Moederszijde',
    loading: 'Achternamen van voorouders verzamelen…',
    emptyNoRoot: 'Selecteer een persoon om de achternamen van de voorouders te tonen.',
    emptyError: (id) => `Kan voorouders voor profiel ${id} niet laden.`,
    summary: (u, k) =>
      `${u} unieke ${u === 1 ? 'achternaam' : 'achternamen'} · ${k} bekende ${k === 1 ? 'profiel' : 'profielen'}`,
    genLabel: (g) => (g === 0 ? 'Hoofdpersoon' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Unieke achternamen:',
    heading: (name) => `Achternamen van voorouders van ${name}`,
    focusHint: 'Klik om te selecteren · dubbelklik als hoofdpersoon',
    unknownSurname: 'Onbekende achternaam',
    settingsGenerations: 'Vooroudergeneraties',
    settingsShowUnknowns: 'Onbekende [?]-aanduidingen tonen',
  },
  pl: PL,
  pt: {
    lang: 'pt',
    title: 'Sobrenomes dos antepassados',
    paternal: 'Paterno',
    maternal: 'Materno',
    loading: 'Reunindo sobrenomes dos antepassados…',
    emptyNoRoot: 'Selecione uma pessoa para exibir os sobrenomes de seus antepassados.',
    emptyError: (id) => `Não foi possível carregar os antepassados do perfil ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'sobrenome único' : 'sobrenomes únicos'} · ${k} ${k === 1 ? 'perfil conhecido' : 'perfis conhecidos'}`,
    genLabel: (g) => (g === 0 ? 'Raiz' : `Ger. ${g}`),
    uniqueSurnamesLabel: 'Sobrenomes únicos:',
    heading: (name) => `Sobrenomes dos antepassados de ${name}`,
    focusHint: 'Clique para selecionar · clique duplo para definir como raiz',
    unknownSurname: 'Sobrenome desconhecido',
    settingsGenerations: 'Gerações de antepassados',
    settingsShowUnknowns: 'Mostrar marcadores desconhecidos [?]',
  },
  ru: {
    lang: 'ru',
    title: 'Фамилии предков',
    paternal: 'По отцовской линии',
    maternal: 'По материнской линии',
    loading: 'Сбор фамилий предков…',
    emptyNoRoot: 'Выберите человека, чтобы отобразить фамилии его предков.',
    emptyError: (id) => `Не удалось загрузить предков для профиля ${id}.`,
    summary: (u, k) =>
      `${u} ${pluralEastSlavic(u, 'уникальная фамилия', 'уникальные фамилии', 'уникальных фамилий')} · ${k} ${pluralEastSlavic(k, 'известный профиль', 'известных профиля', 'известных профилей')}`,
    genLabel: (g) => (g === 0 ? 'Исходное' : `Пок. ${g}`),
    uniqueSurnamesLabel: 'Уникальные фамилии:',
    heading: (name) => `Фамилии предков: ${name}`,
    focusHint: 'Нажмите для выбора · двойной щелчок — сделать исходным лицом',
    unknownSurname: 'Неизвестная фамилия',
    settingsGenerations: 'Поколения предков',
    settingsShowUnknowns: 'Показывать неизвестных [?]',
  },
  sv: {
    lang: 'sv',
    title: 'Anors efternamn',
    paternal: 'På fädernet',
    maternal: 'På mödernet',
    loading: 'Samlar in anors efternamn…',
    emptyNoRoot: 'Välj en person för att visa anornas efternamn.',
    emptyError: (id) => `Kunde inte läsa in anor för profil ${id}.`,
    summary: (u, k) =>
      `${u} ${u === 1 ? 'unikt efternamn' : 'unika efternamn'} · ${k} ${k === 1 ? 'känd profil' : 'kända profiler'}`,
    genLabel: (g) => (g === 0 ? 'Huvudperson' : `Gen. ${g}`),
    uniqueSurnamesLabel: 'Unika efternamn:',
    heading: (name) => `Anors efternamn för ${name}`,
    focusHint: 'Klicka för att välja · dubbelklicka för att ange som huvudperson',
    unknownSurname: 'Okänt efternamn',
    settingsGenerations: 'Anors generationer',
    settingsShowUnknowns: 'Visa okända [?]-platshållare',
  },
  uk: {
    lang: 'uk',
    title: 'Прізвища предків',
    paternal: 'За батьківською лінією',
    maternal: 'За материнською лінією',
    loading: 'Збір прізвищ предків…',
    emptyNoRoot: 'Виберіть особу, щоб відобразити прізвища її предків.',
    emptyError: (id) => `Не вдалося завантажити предків для профілю ${id}.`,
    summary: (u, k) =>
      `${u} ${pluralEastSlavic(u, 'унікальне прізвище', 'унікальні прізвища', 'унікальних прізвищ')} · ${k} ${pluralEastSlavic(k, 'відомий профіль', 'відомі профілі', 'відомих профілів')}`,
    genLabel: (g) => (g === 0 ? 'Головна' : `Пок. ${g}`),
    uniqueSurnamesLabel: 'Унікальні прізвища:',
    heading: (name) => `Прізвища предків: ${name}`,
    focusHint: 'Натисніть для вибору · подвійне натискання — зробити головною особою',
    unknownSurname: 'Невідоме прізвище',
    settingsGenerations: 'Покоління предків',
    settingsShowUnknowns: 'Показувати невідомих [?]',
  },
};

/**
 * Returns the localized message bundle for the given BCP 47 locale tag,
 * falling back to English for unsupported locales.
 */
export function getMessages(locale: string | undefined): SurnamesMessages {
  return CATALOG[resolveLocale(locale)];
}
