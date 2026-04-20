export interface MeasurementRecord {
	id: string;
	width: number;
	height: number;
	x: number;
	y: number;
	createdAt: string;
}

export interface FavoriteRecord {
	key: string;
	width: number;
	height: number;
	createdAt: string;
}

const HISTORY_KEY = 'pixel-measure-history-v1';
const FAVORITES_KEY = 'pixel-measure-favorites-v1';
const HISTORY_LIMIT = 10;

const safeParse = <T>(raw: string | null, fallback: T): T => {
	if (!raw) return fallback;

	try {
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
};

export const loadHistory = (): MeasurementRecord[] => {
	return safeParse<MeasurementRecord[]>(localStorage.getItem(HISTORY_KEY), []);
};

export const saveHistory = (records: MeasurementRecord[]) => {
	const trimmed = records.slice(0, HISTORY_LIMIT);
	localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
};

export const addHistoryRecord = (record: Omit<MeasurementRecord, 'id' | 'createdAt'>): MeasurementRecord[] => {
	const nextRecord: MeasurementRecord = {
		...record,
		id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		createdAt: new Date().toISOString(),
	};

	const next = [nextRecord, ...loadHistory()];
	saveHistory(next);
	return next.slice(0, HISTORY_LIMIT);
};

export const removeHistoryRecord = (id: string): MeasurementRecord[] => {
	const next = loadHistory().filter((record) => record.id !== id);
	saveHistory(next);
	return next;
};

export const clearHistory = (): MeasurementRecord[] => {
	localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
	return [];
};

export const loadFavorites = (): FavoriteRecord[] => {
	return safeParse<FavoriteRecord[]>(localStorage.getItem(FAVORITES_KEY), []);
};

const saveFavorites = (favorites: FavoriteRecord[]) => {
	localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

export const toggleFavoriteSize = (width: number, height: number): FavoriteRecord[] => {
	const key = `${width}x${height}`;
	const current = loadFavorites();
	const exists = current.some((item) => item.key === key);

	if (exists) {
		const filtered = current.filter((item) => item.key !== key);
		saveFavorites(filtered);
		return filtered;
	}

	const nextItem: FavoriteRecord = {
		key,
		width,
		height,
		createdAt: new Date().toISOString(),
	};
	const next = [nextItem, ...current];
	saveFavorites(next);
	return next;
};

export const removeFavoriteSize = (key: string): FavoriteRecord[] => {
	const next = loadFavorites().filter((item) => item.key !== key);
	saveFavorites(next);
	return next;
};

export const isFavoriteSize = (favorites: FavoriteRecord[], width: number, height: number) => {
	const key = `${width}x${height}`;
	return favorites.some((item) => item.key === key);
};

const downloadTextFile = (fileName: string, content: string, mimeType: string) => {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
};

export const exportHistoryAsJson = (records: MeasurementRecord[]) => {
	downloadTextFile('pixel-measure-history.json', JSON.stringify(records, null, 2), 'application/json');
};

export const exportHistoryAsCsv = (records: MeasurementRecord[]) => {
	const header = ['id', 'width', 'height', 'x', 'y', 'createdAt'];
	const rows = records.map((record) => [
		record.id,
		record.width,
		record.height,
		record.x,
		record.y,
		record.createdAt,
	]);

	const csv = [header, ...rows]
		.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
		.join('\n');

	downloadTextFile('pixel-measure-history.csv', csv, 'text/csv;charset=utf-8');
};
