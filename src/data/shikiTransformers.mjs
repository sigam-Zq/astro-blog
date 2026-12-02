// 自定义 Shiki transformers(零额外依赖)
// 支持:
//   ```ts title="a.ts" {1,3-4} showLineNumbers
//   // [!code ++] / [!code --] / [!code highlight] / [!code focus]
const MARK = /[ \t]*(?:\/\/|#|--|;|\/\*|<!--)[ \t]*\[!code (\+\+|--|highlight|focus)\][ \t]*(?:\*\/|-->)?[ \t]*$/;
const CLASS_OF = { '++': 'diff add', '--': 'diff remove', highlight: 'highlighted', focus: 'focused' };

const raw = (ctx) => ctx.options?.meta?.__raw ?? '';

function parseRanges(meta) {
	const m = /\{([\d,\s-]+)\}/.exec(meta);
	const set = new Set();
	if (!m) return set;
	for (const part of m[1].split(',')) {
		const [a, b] = part.trim().split('-').map(Number);
		if (!Number.isFinite(a)) continue;
		for (let i = a; i <= (Number.isFinite(b) ? b : a); i++) set.add(i);
	}
	return set;
}

export const codeBlockTransformers = [
	{
		name: 'code-notation',
		preprocess(code) {
			const marks = {};
			const lines = code.split('\n').map((line, i) => {
				const m = MARK.exec(line);
				if (!m) return line;
				(marks[i + 1] ||= []).push(CLASS_OF[m[1]]);
				return line.replace(MARK, '');
			});
			this.meta.__marks = marks;
			return lines.join('\n');
		},
		line(node, line) {
			const classes = [];
			if (parseRanges(raw(this)).has(line)) classes.push('highlighted');
			for (const c of this.meta.__marks?.[line] ?? []) classes.push(...c.split(' '));
			for (const c of classes) this.addClassToHast(node, c);
			if (classes.includes('diff')) this.addClassToHast(this.pre, 'has-diff');
			if (classes.includes('focused')) this.addClassToHast(this.pre, 'has-focused');
			if (classes.includes('highlighted')) this.addClassToHast(this.pre, 'has-highlighted');
		},
	},
	{
		name: 'code-meta',
		pre(node) {
			const meta = raw(this);
			const title = /title=(?:"([^"]*)"|'([^']*)')/.exec(meta);
			if (title) node.properties['data-title'] = title[1] ?? title[2];
			if (/\bshowLineNumbers\b/.test(meta)) this.addClassToHast(node, 'line-numbers');
		},
	},
];
