import { Editor, Plugin } from "obsidian";
import { parsePlan, PlanError, SoilPlan } from "./plan";

const TEMPLATE = `\`\`\`garden-soil
bag: 50 l
price: 6.50 €
extra: 10 %
raised bed: 2 m x 1 m x 30 cm
herb pot: round 40 cm x 35 cm, x4
\`\`\`
`;

export default class GardenSoilPlugin extends Plugin {
	onload() {
		this.registerMarkdownCodeBlockProcessor("garden-soil", (source, el) => {
			try {
				renderPlan(el, parsePlan(source));
			} catch (error) {
				if (!(error instanceof PlanError)) throw error;
				el.createDiv({ cls: "garden-soil-error", text: error.message });
			}
		});

		this.addCommand({
			id: "insert-calculation",
			name: "Insert a soil calculation",
			editorCallback: (editor: Editor) => editor.replaceSelection(TEMPLATE),
		});
	}
}

function renderPlan(el: HTMLElement, plan: SoilPlan) {
	const table = el.createEl("table", { cls: "garden-soil-table" });
	const head = table.createEl("thead").createEl("tr");
	for (const title of ["Place", "Litres"]) head.createEl("th", { text: title });

	const body = table.createEl("tbody");
	const add = (name: string, litres: number, cls = "") => {
		const row = body.createEl("tr", { cls });
		row.createEl("td", { text: name });
		row.createEl("td", { text: litres.toFixed(0) });
	};
	for (const place of plan.places) add(place.quantity > 1 ? `${place.name} × ${place.quantity}` : place.name, place.litres);
	add(plan.extra > 0 ? `Total with ${plan.extra} % extra` : "Total", plan.litres, "garden-soil-total");

	let text = `You need ${(plan.litres / 1000).toFixed(2)} m³`;
	if (plan.bags !== null && plan.bag !== null) text += `, or ${plan.bags} ${plan.bags === 1 ? "bag" : "bags"} of ${plan.bag} l`;
	if (plan.cost !== null) text += ` for ${`${plan.cost.toFixed(2)} ${plan.currency}`.trim()}`;
	el.createDiv({ cls: "garden-soil-result", text: `${text}.` });
}
