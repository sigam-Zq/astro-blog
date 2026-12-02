import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { resolvePostTags } from '../../data/taxonomy.mjs';
import { ROOT_HUE, ROOT_ICON } from '../../data/rootStyle';
import { SITE_TITLE } from '../../consts';

// 构建时为每篇文章生成 1200×630 的 PNG（satori → SVG，resvg → PNG）。
// 中文字体来自 @fontsource/noto-sans-sc 的 woff 切片，仅在构建时读取，不进前端包。
const require = createRequire(import.meta.url);
const fontDir = join(dirname(require.resolve('@fontsource/noto-sans-sc/package.json')), 'files');

// satori 对同名字体只取一个，所以每个切片用唯一名字，再用 fontFamily 列表逐字回退。
let fontsCache: { name: string; data: Buffer; weight: 700; style: 'normal' }[] | undefined;
function loadFonts() {
	if (fontsCache) return fontsCache;
	fontsCache = readdirSync(fontDir)
		.filter((f) => f.startsWith('noto-sans-sc-') && f.endsWith('-700-normal.woff'))
		.map((f) => ({ name: `NSC-${f}`, data: readFileSync(join(fontDir, f)), weight: 700 as const, style: 'normal' as const }));
	return fontsCache;
}
const fontFamily = () => loadFonts().map((f) => f.name).join(', ');

export const getStaticPaths: GetStaticPaths = async () => {
	const posts = await getCollection('blog');
	return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
};

const h = (type: string, props: Record<string, any>, ...children: any[]) => ({
	type,
	props: { ...props, children: children.length <= 1 ? children[0] : children },
});

const fmt = (d: Date) =>
	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const GET: APIRoute = async ({ props }) => {
	const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'blog'>>>[number] };
	const root = resolvePostTags(post.data.tags)[0][0] as string;
	const hue = ROOT_HUE[root] ?? '#6366f1';
	const icon = ROOT_ICON[root] ?? ROOT_ICON.other;
	const title = post.data.title;
	const fontSize = title.length > 40 ? 52 : title.length > 22 ? 64 : 76;

	const tree = h(
		'div',
		{
			style: {
				width: 1200,
				height: 630,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: '72px 80px',
				boxSizing: 'border-box',
				color: '#fff',
				fontFamily: fontFamily(),
				background: `linear-gradient(135deg, ${hue} 0%, #0f172a 100%)`,
			},
		},
		h(
			'div',
			{ style: { display: 'flex', alignItems: 'center' } },
			h(
				'div',
				{
					style: {
						display: 'flex',
						width: 88,
						height: 88,
						borderRadius: 24,
						background: 'rgba(255,255,255,0.18)',
						alignItems: 'center',
						justifyContent: 'center',
					},
				},
				h(
					'svg',
					{ width: 52, height: 52, viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
					h('path', { d: icon }),
				),
			),
			h('div', { style: { marginLeft: 24, fontSize: 34, fontWeight: 700, opacity: 0.9, textTransform: 'capitalize' } }, root),
		),
		h('div', { style: { display: 'flex', width: 1040, fontSize, fontWeight: 700, lineHeight: 1.3, wordBreak: 'break-word' } }, title),
		h(
			'div',
			{ style: { display: 'flex', justifyContent: 'space-between', width: 1040, fontSize: 30, fontWeight: 700, color: 'rgba(255,255,255,0.85)' } },
			h('div', { style: { display: 'flex' } }, SITE_TITLE),
			h('div', { style: { display: 'flex' } }, fmt(post.data.pubDate)),
		),
	);

	const svg = await satori(tree as any, { width: 1200, height: 630, fonts: loadFonts() as any });
	const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
	return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
