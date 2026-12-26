import { useEffect, useMemo, type DependencyList } from "react";
import * as THREE from "three";
import type { PosterContent } from "./types";

const FONT = "Inter, Arial, sans-serif";

function makeTexture(
	width: number,
	height: number,
	draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	draw(canvas.getContext("2d")!, width, height);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

/** memoise a texture (or any disposable) and free its GPU memory on unmount */
export function useCanvasAsset<T extends { dispose(): void }>(
	factory: () => T,
	deps: DependencyList,
): T {
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const asset = useMemo(factory, deps);
	useEffect(() => () => asset.dispose(), [asset]);
	return asset;
}

function roundRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number,
) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + w - r, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + r);
	ctx.lineTo(x + w, y + h - r);
	ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}

// shrinks the font until the text fits; leaves ctx.font set
function fitText(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	weight: number,
	size: number,
	min = 12,
) {
	let s = size;
	ctx.font = `${weight} ${s}px ${FONT}`;
	while (s > min && ctx.measureText(text).width > maxWidth) {
		s -= 1;
		ctx.font = `${weight} ${s}px ${FONT}`;
	}
	return s;
}

/* ------------------------------ logo ------------------------------ */
function drawMark(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	s: number,
) {
	ctx.save();
	ctx.translate(cx, cy);
	ctx.scale(s, s);
	ctx.shadowColor = "#7FE3FF";
	ctx.shadowBlur = 18;

	const grad = ctx.createLinearGradient(-40, 40, 40, -40);
	grad.addColorStop(0, "#FFFFFF");
	grad.addColorStop(1, "#7FE3FF");
	ctx.fillStyle = grad;
	ctx.beginPath();
	ctx.moveTo(0, -48);
	ctx.lineTo(44, 42);
	ctx.lineTo(24, 42);
	ctx.lineTo(0, -10);
	ctx.lineTo(-24, 42);
	ctx.lineTo(-44, 42);
	ctx.closePath();
	ctx.fill();

	ctx.strokeStyle = "#7FE3FF";
	ctx.lineWidth = 10;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.ellipse(0, 12, 46, 15, -0.35, 0.2, Math.PI * 1.15);
	ctx.stroke();
	ctx.restore();
}

export function createLogoTexture(text: string, markOnly = false) {
	return makeTexture(1024, markOnly ? 512 : 256, (ctx, w, h) => {
		ctx.clearRect(0, 0, w, h);
		if (markOnly) {
			drawMark(ctx, w / 2, h / 2, 3.6);
			return;
		}
		drawMark(ctx, 220, 128, 1.4);
		ctx.shadowColor = "rgba(127,227,255,0.55)";
		ctx.shadowBlur = 12;
		ctx.fillStyle = "#FFFFFF";
		fitText(ctx, text, w - 315 - 40, 700, 108);
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		ctx.fillText(text, 315, 134);
	});
}

/* ----------------------------- poster ----------------------------- */
export function createPosterTexture(
	p: PosterContent,
	brand: string,
	domain: string,
	edition: string,
) {
	return makeTexture(512, 910, (ctx, w, h) => {
		ctx.textBaseline = "alphabetic";
		ctx.textAlign = "left";

		ctx.fillStyle = "#F8FAFC";
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = "#1E293B";
		ctx.fillRect(0, 0, w, 160);
		ctx.fillStyle = p.accent;
		ctx.fillRect(0, 152, w, 10);

		ctx.fillStyle = p.accent;
		ctx.font = `700 22px ${FONT}`;
		ctx.fillText(`${brand} OVERVIEW`, 36, 56);

		ctx.fillStyle = "#FFFFFF";
		fitText(ctx, p.title, w - 72, 700, 58);
		ctx.fillText(p.title, 36, 122);

		ctx.fillStyle = "#334155";
		fitText(ctx, p.subtitle, w - 72, 600, 24);
		ctx.fillText(p.subtitle, 36, 222);

		ctx.fillStyle = "#E2E8F0";
		ctx.fillRect(36, 246, w - 72, 3);

		p.bullets.forEach((b, i) => {
			const y = 285 + i * 165;
			ctx.fillStyle = "#FFFFFF";
			ctx.strokeStyle = "#CBD5E1";
			ctx.lineWidth = 2;
			roundRect(ctx, 36, y, w - 72, 138, 16);
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = p.accent;
			ctx.beginPath();
			ctx.arc(82, y + 48, 22, 0, Math.PI * 2);
			ctx.fill();

			ctx.fillStyle = "#0F172A";
			ctx.font = `700 22px ${FONT}`;
			ctx.textAlign = "center";
			ctx.fillText(`0${i + 1}`, 82, y + 56);
			ctx.textAlign = "left";

			ctx.fillStyle = "#0F172A";
			fitText(ctx, b.h, w - 158, 700, 26);
			ctx.fillText(b.h, 122, y + 56);

			ctx.fillStyle = "#475569";
			fitText(ctx, b.p, w - 158, 400, 20);
			ctx.fillText(b.p, 122, y + 96);
		});

		ctx.fillStyle = "#E2E8F0";
		ctx.fillRect(36, 825, w - 72, 2);
		ctx.fillStyle = "#64748B";
		ctx.font = `600 18px ${FONT}`;
		ctx.fillText(domain, 36, 865);
		ctx.textAlign = "right";
		ctx.fillText(edition, w - 36, 865);
	});
}

/* --------------------------- reception desk --------------------------- */
export function createDeskFrontTexture(title: string, subtitle: string) {
	return makeTexture(1024, 440, (ctx, w, h) => {
		ctx.fillStyle = "#F2F4F5";
		ctx.fillRect(0, 0, w, h);

		const wave = () => {
			ctx.beginPath();
			ctx.moveTo(0, 310);
			ctx.bezierCurveTo(280, 310, 420, 175, 760, 175);
			ctx.lineTo(1024, 175);
			ctx.stroke();
		};
		ctx.save();
		ctx.shadowColor = "#7FE3FF";
		ctx.shadowBlur = 16;
		ctx.strokeStyle = "#38BDF8";
		ctx.lineWidth = 10;
		wave();
		ctx.restore();
		ctx.strokeStyle = "#7FE3FF";
		ctx.lineWidth = 4;
		wave();

		ctx.textAlign = "left";
		ctx.fillStyle = "#334155";
		ctx.font = `700 66px ${FONT}`;
		ctx.fillText(title, 84, 168);
		ctx.fillStyle = "#64748B";
		ctx.font = `500 28px ${FONT}`;
		ctx.fillText(subtitle, 84, 214);
	});
}

/* ------------------- baked light textures (no real lights) ------------------- */
/** round halo: coloured centre fading to a transparent edge */
export function createHaloTexture(rgb = "127,227,255", size = 512) {
	return makeTexture(size, size, (ctx, w, h) => {
		const g = ctx.createRadialGradient(
			w / 2,
			h / 2,
			0,
			w / 2,
			h / 2,
			w / 2,
		);
		g.addColorStop(0, `rgba(${rgb},0.9)`);
		g.addColorStop(0.45, `rgba(${rgb},0.3)`);
		g.addColorStop(1, `rgba(${rgb},0)`);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
	});
}

/** strongest at the TOP of the texture, fading to transparent at the bottom */
export function createFadeTexture(rgb = "255,255,255", peak = 0.8) {
	return makeTexture(8, 128, (ctx, w, h) => {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, `rgba(${rgb},${peak})`);
		g.addColorStop(1, `rgba(${rgb},0)`);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
	});
}

/* ------------------------- animated LED screen ------------------------- */
export class AnimatedScreen {
	readonly texture: THREE.CanvasTexture;
	private ctx: CanvasRenderingContext2D;
	private title: string;
	private interval: number;
	private last = -Infinity;
	private readonly w = 1024;
	private readonly h = 580;

	constructor(title: string, fps = 30) {
		this.title = title;
		this.interval = 1 / fps;
		const canvas = document.createElement("canvas");
		canvas.width = this.w;
		canvas.height = this.h;
		this.ctx = canvas.getContext("2d")!;
		this.texture = new THREE.CanvasTexture(canvas);
		this.texture.colorSpace = THREE.SRGBColorSpace;
		this.texture.anisotropy = 4;
		this.draw(0);
	}

	/** call every frame; it only redraws at `fps` because canvas uploads are expensive */
	update(t: number) {
		if (t - this.last < this.interval) return;
		this.last = t;
		this.draw(t);
	}

	dispose() {
		this.texture.dispose();
	}

	private draw(t: number) {
		const { ctx, w, h } = this;
		const cx = w / 2;
		const cy = h / 2;

		const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.65);
		bg.addColorStop(0, "#0C4A6E");
		bg.addColorStop(0.45, "#0B1E3B");
		bg.addColorStop(1, "#040914");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, w, h);

		ctx.strokeStyle = "rgba(127,227,255,0.25)";
		ctx.lineWidth = 2;
		for (let i = -8; i <= 8; i++) {
			ctx.beginPath();
			ctx.moveTo(cx + i * 24, cy);
			ctx.lineTo(cx + i * 160, h);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(cx + i * 24, cy);
			ctx.lineTo(cx + i * 160, 0);
			ctx.stroke();
		}

		for (let j = 0; j < 7; j++) {
			const p = (t * 0.35 + j / 7) % 1;
			const s = Math.pow(p, 2.1);
			const rw = 60 + s * w * 1.1;
			const rh = 34 + s * h * 1.1;
			ctx.strokeStyle = `rgba(127,227,255,${(1 - p) * 0.55})`;
			ctx.lineWidth = 2 + s * 3;
			ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
		}

		ctx.save();
		ctx.shadowColor = "#7FE3FF";
		ctx.shadowBlur = 24;
		ctx.strokeStyle = "#7FE3FF";
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.arc(cx, cy, 48 + Math.sin(t * 2.5) * 6, 0, Math.PI * 2);
		ctx.stroke();
		ctx.restore();

		ctx.fillStyle = "rgba(255,255,255,0.92)";
		ctx.font = `700 34px ${FONT}`;
		ctx.textAlign = "center";
		ctx.fillText(this.title, cx, h - 42);

		this.texture.needsUpdate = true;
	}
}
