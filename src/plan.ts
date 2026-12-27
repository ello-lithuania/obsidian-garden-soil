export class PlanError extends Error {}

const NUMBER = String.raw`(\d+(?:[.,]\d+)?)`;

function toNumber(text: string): number {
	return Number(text.replace(",", "."));
}

/** Splits the source into "name: value" pairs, skipping blank lines and # comments. */
function readLines(source: string): { line: string; name: string; key: string; value: string }[] {
	const rows = [];
	for (const raw of source.split("\n")) {
		const line = raw.trim();
		if (!line || line.startsWith("#")) continue;
		const colon = line.indexOf(":");
		if (colon < 1) throw new PlanError(`Expected "name: value", not "${line}"`);
		const name = line.slice(0, colon).trim();
		rows.push({ line, name, key: name.toLowerCase(), value: line.slice(colon + 1).trim() });
	}
	return rows;
}

/** Takes ", x4" off the end of a value. */
function takeQuantity(value: string, line: string): { rest: string; quantity: number } {
	const match = /[,;\s]\s*x\s*(\d+)$/i.exec(value);
	if (!match?.[1]) return { rest: value, quantity: 1 };
	const quantity = Number(match[1]);
	if (quantity < 1) throw new PlanError(`The quantity must be at least 1: "${line}"`);
	return { rest: value.slice(0, match.index).trim(), quantity };
}

export interface Place {
	name: string;
	quantity: number;
	litres: number;
}

export interface SoilPlan {
	places: Place[];
	/** Litres to buy, with the extra for settling. */
	litres: number;
	extra: number;
	bag: number | null;
	bags: number | null;
	cost: number | null;
	currency: string;
}

const DECIMETRES: Record<string, number> = { mm: 0.01, cm: 0.1, m: 10 };
const ROUNDING = 1e-9;

/** Reads "2 m" and returns decimetres, so that a product of three is in litres. */
function readLength(text: string, line: string): number {
	const match = new RegExp(`^${NUMBER}\\s*(mm|cm|m)$`, "i").exec(text.trim());
	if (!match?.[1] || !match[2]) throw new PlanError(`Write every size with a unit, for example "30 cm": "${line}"`);
	return toNumber(match[1]) * (DECIMETRES[match[2].toLowerCase()] ?? 0);
}

/** Reads "2 m x 1 m x 30 cm" or "round 40 cm x 35 cm". */
function readVolume(value: string, line: string): number {
	const round = /^round\s+/i.exec(value);
	const sizes = value
		.slice(round ? round[0].length : 0)
		.split(/\s*[x×*]\s*/i)
		.map((size) => readLength(size, line));
	const [a, b, c] = sizes;
	if (round && sizes.length === 2 && a !== undefined && b !== undefined) return (Math.PI * a * a * b) / 4;
	if (!round && sizes.length === 3 && a !== undefined && b !== undefined && c !== undefined) return a * b * c;
	throw new PlanError(
		`Write a bed as "2 m x 1 m x 30 cm" or a pot as "round 40 cm x 35 cm", not "${line}"`,
	);
}

export function parsePlan(source: string): SoilPlan {
	let bag: number | null = null;
	let price: number | null = null;
	let currency = "";
	let extra = 0;
	const places: Place[] = [];

	for (const { line, name, key, value } of readLines(source)) {
		if (key === "bag") {
			const match = new RegExp(`^${NUMBER}\\s*(?:l|litres?|liters?)?$`, "i").exec(value);
			if (!match?.[1] || toNumber(match[1]) === 0) throw new PlanError(`Write the bag size in litres, for example "bag: 50 l"`);
			bag = toNumber(match[1]);
		} else if (key === "price") {
			const match = new RegExp(`^([^\\d\\s]*)\\s*${NUMBER}\\s*([^\\d\\s]*)$`).exec(value);
			if (!match?.[2]) throw new PlanError(`Write the price of one bag as "6.50 €", not "${line}"`);
			price = toNumber(match[2]);
			currency = match[1] || match[3] || "";
		} else if (key === "extra") {
			const match = new RegExp(`^${NUMBER}\\s*%?$`).exec(value);
			if (!match?.[1] || toNumber(match[1]) > 100) throw new PlanError(`"extra" is a percentage from 0 to 100`);
			extra = toNumber(match[1]);
		} else {
			const { rest, quantity } = takeQuantity(value, line);
			places.push({ name, quantity, litres: readVolume(rest, line) * quantity });
		}
	}

	if (!places.length) throw new PlanError('Add at least one bed, for example "raised bed: 2 m x 1 m x 30 cm"');
	if (price !== null && bag === null) throw new PlanError('Add the bag size too, for example "bag: 50 l"');

	const litres = (places.reduce((sum, place) => sum + place.litres, 0) * (100 + extra)) / 100;
	const bags = bag === null ? null : Math.ceil(litres / bag - ROUNDING);
	return { places, litres, extra, bag, bags, cost: price === null || bags === null ? null : bags * price, currency };
}
