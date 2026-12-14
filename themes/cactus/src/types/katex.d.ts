declare module "katex" {
	export interface KatexOptions {
		displayMode?: boolean;
		throwOnError?: boolean;
		output?: "html" | "mathml" | "htmlAndMathml";
		strict?: boolean | "ignore" | "warn" | "error";
		trust?: boolean;
	}
	const katex: {
		renderToString(tex: string, options?: KatexOptions): string;
	};
	export default katex;
}
