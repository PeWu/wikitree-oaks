import type { WikiTreePerson } from '@oaksjs/plugin/types';

export interface WikiTreeDataStatus {
  BirthDate?: string;
  DeathDate?: string;
  [key: string]: string | undefined;
}

export interface NormalizedWikiTreePerson extends WikiTreePerson {
  Id: number;
  Name: string;
  ShortName: string;
  BirthName: string;
  BirthNamePrivate: string;
  LongName: string;
  LongNamePrivate: string;
  RealName: string;
  FirstName: string;
  MiddleName: string;
  LastNameAtBirth: string;
  LastNameCurrent: string;
  Gender: string;
  BirthDate: string;
  DeathDate: string;
  BirthDateDecade: string;
  DeathDateDecade: string;
  BirthLocation: string;
  DeathLocation: string;
  FatherPedigree?: string;
  MotherPedigree?: string;
  Father: number;
  Mother: number;
  IsLiving: number;
  Privacy: number;
  DataStatus: WikiTreeDataStatus;
  marriage_date?: string;
  marriage_location?: string;
  marriage_end_date?: string;
  Parents?: Record<string, NormalizedWikiTreePerson>;
  Spouses?: Record<string, NormalizedWikiTreePerson>;
  Children?: Record<string, NormalizedWikiTreePerson>;
  Siblings?: Record<string, NormalizedWikiTreePerson>;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asPositiveInt(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.trunc(value);
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  return 0;
}

export function computeDecade(dateStr: string | undefined): string {
  const raw = asString(dateStr);
  if (!raw || raw.startsWith('0000')) return 'unknown';
  const match = /^(\d{3,4})/.exec(raw);
  if (!match) return 'unknown';
  const year = Number.parseInt(match[1]!, 10);
  if (!Number.isFinite(year) || year <= 0) return 'unknown';
  const decade = Math.floor(year / 10) * 10;
  return `${decade}s`;
}

function normalizeDateString(value: unknown): string {
  const raw = asString(value);
  if (!raw) return '0000-00-00';
  return raw;
}

function normalizeRelativeCollection(
  col: Record<string, WikiTreePerson> | WikiTreePerson[] | undefined,
): Record<string, NormalizedWikiTreePerson> | undefined {
  if (!col) return undefined;
  const entries = Array.isArray(col)
    ? col.map((item) => [String(item.Id ?? item.Name ?? ''), item] as const)
    : Object.entries(col);
  if (entries.length === 0) return undefined;

  const out: Record<string, NormalizedWikiTreePerson> = {};
  for (const [key, rel] of entries) {
    if (!rel || typeof rel !== 'object') continue;
    const normalized = normalizeWikiTreePerson(rel, false);
    const outKey = normalized.Id > 0 ? String(normalized.Id) : key;
    if (outKey) {
      out[outKey] = normalized;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Normalizes a raw OAKS `WikiTreePerson` (whether from native WikiTree API or
 * `@oaksjs/shell`'s `hubToWikiTree` converter) so `wikitree-dynamic-tree` views
 * always receive expected derived name, date, decade, and privacy fields.
 */
export function normalizeWikiTreePerson(
  raw: WikiTreePerson,
  includeRelatives = true,
): NormalizedWikiTreePerson {
  const id = asPositiveInt(raw.Id);
  const name = asString(raw.Name) || (id > 0 ? String(id) : '');
  const firstName = asString(raw.FirstName);
  const middleName = asString(raw.MiddleName);
  const realName = asString(raw.RealName) || firstName;
  const lastNameAtBirth = asString(raw.LastNameAtBirth);
  const lastNameCurrent = asString(raw.LastNameCurrent) || lastNameAtBirth;

  const rawLongName = asString(raw.LongName);
  const rawLongNamePrivate = asString(raw.LongNamePrivate);
  const rawShortName = asString(raw.ShortName);
  const rawBirthName = asString(raw.BirthName);
  const rawBirthNamePrivate = asString(raw.BirthNamePrivate);

  const preferredGiven = realName || firstName;
  const computedShort = [preferredGiven, lastNameCurrent || lastNameAtBirth]
    .filter(Boolean)
    .join(' ')
    .trim();
  const computedFull = [
    asString(raw.Prefix),
    firstName || realName,
    middleName,
    lastNameAtBirth && lastNameCurrent && lastNameAtBirth !== lastNameCurrent
      ? `(${lastNameAtBirth}) ${lastNameCurrent}`
      : lastNameCurrent || lastNameAtBirth,
    asString(raw.Suffix),
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  const computedBirth = [firstName || realName, middleName, lastNameAtBirth]
    .filter(Boolean)
    .join(' ')
    .trim();

  const longName =
    rawLongName || computedFull || rawLongNamePrivate || computedShort || name || 'Unknown';
  const longNamePrivate = rawLongNamePrivate || longName;
  const shortName =
    rawShortName || computedShort || longNamePrivate || longName || name || 'Unknown';
  const birthName = rawBirthName || computedBirth || shortName;
  const birthNamePrivate = rawBirthNamePrivate || birthName;

  const birthDate = normalizeDateString(raw.BirthDate);
  const deathDate = normalizeDateString(raw.DeathDate);

  const rawDataStatus =
    raw.DataStatus && typeof raw.DataStatus === 'object'
      ? (raw.DataStatus as WikiTreeDataStatus)
      : {};
  const dataStatus: WikiTreeDataStatus = {
    BirthDate: rawDataStatus.BirthDate ?? (birthDate !== '0000-00-00' ? 'certain' : ''),
    DeathDate: rawDataStatus.DeathDate ?? (deathDate !== '0000-00-00' ? 'certain' : ''),
    ...rawDataStatus,
  };

  const privacy =
    typeof raw.Privacy === 'number' && Number.isFinite(raw.Privacy) ? raw.Privacy : 60;
  const isLiving =
    typeof raw.IsLiving === 'number' ? raw.IsLiving : deathDate !== '0000-00-00' ? 0 : 1;

  const marriageDate = asString(raw.marriage_date) || undefined;
  const marriageLocation = asString(raw.marriage_location) || undefined;
  const marriageEndDate = asString(raw.marriage_end_date) || undefined;

  const {
    Parents: rawParents,
    Spouses: rawSpouses,
    Children: rawChildren,
    Siblings: rawSiblings,
    ...restRaw
  } = raw;

  const result: NormalizedWikiTreePerson = {
    ...restRaw,
    Id: id,
    Name: name,
    ShortName: shortName,
    BirthName: birthName,
    BirthNamePrivate: birthNamePrivate,
    LongName: longName,
    LongNamePrivate: longNamePrivate,
    RealName: realName,
    FirstName: firstName,
    MiddleName: middleName,
    LastNameAtBirth: lastNameAtBirth,
    LastNameCurrent: lastNameCurrent,
    Gender: asString(raw.Gender),
    BirthDate: birthDate,
    DeathDate: deathDate,
    BirthDateDecade: asString(raw.BirthDateDecade) || computeDecade(birthDate),
    DeathDateDecade: asString(raw.DeathDateDecade) || computeDecade(deathDate),
    BirthLocation: asString(raw.BirthLocation),
    DeathLocation: asString(raw.DeathLocation),
    Father: asPositiveInt(raw.Father),
    Mother: asPositiveInt(raw.Mother),
    IsLiving: isLiving,
    Privacy: privacy,
    DataStatus: dataStatus,
    ...(marriageDate ? { marriage_date: marriageDate } : {}),
    ...(marriageLocation ? { marriage_location: marriageLocation } : {}),
    ...(marriageEndDate ? { marriage_end_date: marriageEndDate } : {}),
  };

  if (includeRelatives) {
    const parents = normalizeRelativeCollection(rawParents);
    const spouses = normalizeRelativeCollection(rawSpouses);
    const children = normalizeRelativeCollection(rawChildren);
    const siblings = normalizeRelativeCollection(rawSiblings);
    if (parents) result.Parents = parents;
    if (spouses) result.Spouses = spouses;
    if (children) result.Children = children;
    if (siblings) result.Siblings = siblings;
  }

  return result;
}

/**
 * Merges two normalized person records without discarding populated relative maps
 * or non-empty fields when a shallow nested record arrives after a full record.
 */
export function mergeNormalizedPerson(
  existing: NormalizedWikiTreePerson | undefined,
  incoming: NormalizedWikiTreePerson,
): NormalizedWikiTreePerson {
  if (!existing) return incoming;
  return {
    ...existing,
    ...incoming,
    Id: incoming.Id || existing.Id,
    Name: incoming.Name || existing.Name,
    ShortName: incoming.ShortName || existing.ShortName,
    BirthName: incoming.BirthName || existing.BirthName,
    BirthNamePrivate: incoming.BirthNamePrivate || existing.BirthNamePrivate,
    LongName: incoming.LongName || existing.LongName,
    LongNamePrivate: incoming.LongNamePrivate || existing.LongNamePrivate,
    FirstName: incoming.FirstName || existing.FirstName,
    MiddleName: incoming.MiddleName || existing.MiddleName,
    RealName: incoming.RealName || existing.RealName,
    LastNameAtBirth: incoming.LastNameAtBirth || existing.LastNameAtBirth,
    LastNameCurrent: incoming.LastNameCurrent || existing.LastNameCurrent,
    Gender: incoming.Gender || existing.Gender,
    DataStatus: {
      ...existing.DataStatus,
      ...incoming.DataStatus,
      BirthDate:
        incoming.BirthDate === '0000-00-00'
          ? existing.DataStatus.BirthDate
          : incoming.DataStatus.BirthDate,
      DeathDate:
        incoming.DeathDate === '0000-00-00'
          ? existing.DataStatus.DeathDate
          : incoming.DataStatus.DeathDate,
    },
    BirthDate:
      incoming.BirthDate && incoming.BirthDate !== '0000-00-00'
        ? incoming.BirthDate
        : existing.BirthDate,
    DeathDate:
      incoming.DeathDate && incoming.DeathDate !== '0000-00-00'
        ? incoming.DeathDate
        : existing.DeathDate,
    BirthDateDecade:
      incoming.BirthDateDecade !== 'unknown' ? incoming.BirthDateDecade : existing.BirthDateDecade,
    DeathDateDecade:
      incoming.DeathDateDecade !== 'unknown' ? incoming.DeathDateDecade : existing.DeathDateDecade,
    BirthLocation: incoming.BirthLocation || existing.BirthLocation,
    DeathLocation: incoming.DeathLocation || existing.DeathLocation,
    Father: incoming.Father || existing.Father,
    Mother: incoming.Mother || existing.Mother,
    Photo: incoming.Photo ?? existing.Photo,
    PhotoData: incoming.PhotoData ?? existing.PhotoData,
    Parents: incoming.Parents ? { ...existing.Parents, ...incoming.Parents } : existing.Parents,
    Spouses: incoming.Spouses ? { ...existing.Spouses, ...incoming.Spouses } : existing.Spouses,
    Children: incoming.Children
      ? { ...existing.Children, ...incoming.Children }
      : existing.Children,
    Siblings: incoming.Siblings
      ? { ...existing.Siblings, ...incoming.Siblings }
      : existing.Siblings,
  };
}

export interface WtDateOptions {
  formatString?: string;
  withCertainty?: boolean;
  statusFormat?: 'abbreviations' | 'words' | 'symbols';
  returnUnknown?: string;
}

/**
 * Compatible offline implementation of `wikitree-dynamic-tree`'s `wtDate(person, field, options)`.
 */
export function formatWikiTreeDate(
  person: Partial<NormalizedWikiTreePerson> | null | undefined,
  field: 'BirthDate' | 'DeathDate' | 'marriage_date' | string,
  options: WtDateOptions = {},
): string {
  if (!person) return options.returnUnknown ?? '[unknown]';
  const raw = asString(person[field]);
  const decadeField = `${field}Decade`;
  const decade = asString(person[decadeField]);
  const fallback = options.returnUnknown ?? '[unknown]';

  if (!raw || raw === '0000-00-00') {
    if (decade && decade !== 'unknown') return decade;
    return fallback;
  }

  const parts = raw.split('-');
  const year = Number.parseInt(parts[0] ?? '0', 10);
  const month = Number.parseInt(parts[1] ?? '0', 10);
  const day = Number.parseInt(parts[2] ?? '0', 10);

  if (!Number.isFinite(year) || year <= 0) {
    if (decade && decade !== 'unknown') return decade;
    return fallback;
  }

  const format = options.formatString ?? 'D MMM YYYY';
  const hasMonth = Number.isFinite(month) && month >= 1 && month <= 12;
  const hasDay = hasMonth && Number.isFinite(day) && day >= 1 && day <= 31;

  let formatted: string;
  if (format === 'YYYY') {
    formatted = String(year);
  } else if (format === 'YYYY-MM-DD') {
    const mm = hasMonth ? String(month).padStart(2, '0') : '00';
    const dd = hasDay ? String(day).padStart(2, '0') : '00';
    formatted = `${String(year).padStart(4, '0')}-${mm}-${dd}`;
  } else if (format === 'MMMM D, YYYY') {
    if (hasDay) formatted = `${MONTHS_LONG[month - 1]} ${day}, ${year}`;
    else if (hasMonth) formatted = `${MONTHS_LONG[month - 1]} ${year}`;
    else formatted = String(year);
  } else if (format === 'MMM D, YYYY') {
    if (hasDay) formatted = `${MONTHS_SHORT[month - 1]} ${day}, ${year}`;
    else if (hasMonth) formatted = `${MONTHS_SHORT[month - 1]} ${year}`;
    else formatted = String(year);
  } else if (format === 'D MMMM YYYY') {
    if (hasDay) formatted = `${day} ${MONTHS_LONG[month - 1]} ${year}`;
    else if (hasMonth) formatted = `${MONTHS_LONG[month - 1]} ${year}`;
    else formatted = String(year);
  } else {
    // Default: D MMM YYYY
    if (hasDay) formatted = `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
    else if (hasMonth) formatted = `${MONTHS_SHORT[month - 1]} ${year}`;
    else formatted = String(year);
  }

  if (options.withCertainty !== false) {
    const status = person.DataStatus?.[field];
    const prefix = formatDateCertainty(status, options.statusFormat ?? 'abbreviations');
    if (prefix) return `${prefix} ${formatted}`;
  }
  return formatted;
}

function formatDateCertainty(
  status: string | undefined,
  mode: 'abbreviations' | 'words' | 'symbols',
): string {
  switch (status) {
    case 'before':
      return mode === 'symbols' ? '<' : mode === 'words' ? 'before' : 'bef.';
    case 'after':
      return mode === 'symbols' ? '>' : mode === 'words' ? 'after' : 'aft.';
    case 'guess':
      return mode === 'symbols' ? '~' : mode === 'words' ? 'about' : 'abt.';
    default:
      return '';
  }
}

export interface WtCompleteNameOptions {
  fields?: readonly string[];
  noNicknames?: boolean;
}

/**
 * Compatible offline implementation of `wikitree-dynamic-tree`'s `wtCompleteName(person, options)`.
 */
export function formatWikiTreeName(
  person: Partial<NormalizedWikiTreePerson> | null | undefined,
  options: WtCompleteNameOptions = {},
): string {
  if (!person) return 'Unknown';
  const parts: string[] = [];
  const prefix = asString(person.Prefix);
  const first = asString(person.FirstName) || asString(person.RealName);
  const middle = asString(person.MiddleName);
  const nick = options.noNicknames ? '' : asString(person.Nicknames);
  const lnab = asString(person.LastNameAtBirth);
  const lnc = asString(person.LastNameCurrent);
  const suffix = asString(person.Suffix);

  if (prefix) parts.push(prefix);
  if (first) parts.push(first);
  if (middle) parts.push(middle);
  if (nick) parts.push(`"${nick}"`);
  if (lnab && lnc && lnab !== lnc) {
    parts.push(`(${lnab}) ${lnc}`);
  } else if (lnc || lnab) {
    parts.push(lnc || lnab);
  }
  if (suffix) parts.push(suffix);

  return (
    parts.join(' ').trim() ||
    asString(person.LongNamePrivate) ||
    asString(person.LongName) ||
    asString(person.ShortName) ||
    asString(person.Name) ||
    'Unknown'
  );
}
