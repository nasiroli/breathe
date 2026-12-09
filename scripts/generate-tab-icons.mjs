#!/usr/bin/env node

/**
 * Renders the Hugeicons used by Breathe's tab bar into density-variant PNGs.
 *
 *   assets/images/tabIcons/home.png      24x24
 *   assets/images/tabIcons/home@2x.png   48x48
 *   assets/images/tabIcons/home@3x.png   72x72
 *
 * Usage: bun run tabs:icons  (or: node scripts/generate-tab-icons.mjs)
 */
import {
	Activity01Icon,
	Flower01Icon,
	HeartPulseIcon,
	NotebookPenIcon,
	WindIcon,
} from "@hugeicons/core-free-icons";
import { mkdir, writeFile } from "node:fs/promises";

import { Resvg } from "@resvg/resvg-js";
import path from "node:path";

const OUT_DIR = path.resolve("assets/images/tabIcons");
const BASE_SIZE = 24;
const SCALES = [1, 2, 3];

const icons = {
	home: HeartPulseIcon,
	breathe: WindIcon,
	meditate: Flower01Icon,
	journal: NotebookPenIcon,
	progress: Activity01Icon,
};

const kebab = key => key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`);
const escape = value =>
	String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");

/** Turns Hugeicons' [tag, attrs] tuples into an SVG document. */
function toSvg(icon) {
	const children = icon
		.map(([tag, attrs]) => {
			const merged = { fill: "none", ...attrs };
			delete merged.key;

			const attributes = Object.entries(merged)
				.map(([key, value]) => {
					const resolved = String(value).replace(
						"currentColor",
						"#000000",
					);
					return `${kebab(key)}="${escape(resolved)}"`;
				})
				.join(" ");

			return `\t<${tag} ${attributes} />`;
		})
		.join("\n");

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${BASE_SIZE}" height="${BASE_SIZE}" viewBox="0 0 ${BASE_SIZE} ${BASE_SIZE}">\n${children}\n</svg>\n`;
}

await mkdir(OUT_DIR, { recursive: true });

for (const [name, icon] of Object.entries(icons)) {
	const svg = toSvg(icon);

	for (const scale of SCALES) {
		const size = BASE_SIZE * scale;
		const png = new Resvg(svg, {
			background: "rgba(0,0,0,0)",
			fitTo: { mode: "width", value: size },
		})
			.render()
			.asPng();

		const suffix = scale === 1 ? "" : `@${scale}x`;
		const file = path.join(OUT_DIR, `${name}${suffix}.png`);
		await writeFile(file, png);
		console.log(`${path.relative(process.cwd(), file)}  ${size}x${size}`);
	}
}
