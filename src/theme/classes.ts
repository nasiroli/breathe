/** Static Uniwind class maps — Tailwind scans literal strings, so never build class names dynamically. */
export const toneClass = {
	surface: "bg-surface",
	soft: "bg-surface-soft",
	muted: "bg-surface-muted",
	primary: "bg-primary",
	accent: "bg-accent-soft",
} as const;

export const radiusClass = {
	sm: "rounded-xl",
	md: "rounded-[18px]",
	lg: "rounded-3xl",
	xl: "rounded-4xl",
	pill: "rounded-full",
} as const;

export const textToneClass = {
	default: "text-foreground",
	secondary: "text-foreground-secondary",
	muted: "text-foreground-muted",
	primary: "text-primary",
	inverse: "text-on-primary",
	accent: "text-accent",
	danger: "text-danger",
} as const;

export const typeClass = {
	display: "type-display",
	heading: "type-heading",
	title: "type-title",
	subtitle: "type-subtitle",
	body: "type-body",
	bodyStrong: "type-body-strong",
	small: "type-small",
	smallStrong: "type-small-strong",
	caption: "type-caption",
	number: "type-number",
} as const;

export const alignClass = {
	auto: "",
	left: "text-left",
	center: "text-center",
	right: "text-right",
} as const;
