import * as THREE from "three";
import { canvasTexture, PavilionResources } from "./materials";
import type { LuxuryCorporateConfig } from "./types";

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, weight: number) {
	ctx.font = `${weight} ${size}px Arial, sans-serif`;
	const fitted = Math.min(size, size * maxWidth / Math.max(1, ctx.measureText(text).width));
	ctx.font = `${weight} ${fitted}px Arial, sans-serif`;
}

export function createBrandTexture(config: LuxuryCorporateConfig, resources: PavilionResources, desk = false) {
	const { branding, colors } = config;
	let logoBox = { x: 0, y: 0, width: 180, height: 130 };
	const texture = canvasTexture(resources, 2048, desk ? 640 : 320, (ctx, canvas) => {
		ctx.fillStyle = colors.primary;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		fitText(ctx, branding.companyName, 1320, desk ? 175 : 150, 500);
		const textWidth = ctx.measureText(branding.companyName).width;
		const left = (canvas.width - textWidth - 240) / 2;
		logoBox = { x: left, y: desk ? 235 : 55, width: 180, height: 130 };
		ctx.fillStyle = colors.gold;
		// A configurable logo replaces this restrained double-stripe monogram.
		for (let i = 0; i < 2; i++) {
			const x = left + 75 + i * 85, y = logoBox.y;
			ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 65, y);
			ctx.lineTo(x - 10, y + 120); ctx.lineTo(x - 75, y + 120); ctx.fill();
		}
		ctx.fillStyle = colors.charcoal; ctx.textBaseline = "middle";
		ctx.fillText(branding.companyName, left + 240, desk ? 310 : 123);
		if (!desk) {
			fitText(ctx, branding.tagline, 1610, 66, 400);
			ctx.textAlign = "center"; ctx.fillText(branding.tagline, canvas.width / 2, 246);
		}
	});
	if (branding.logoPath) resources.loadTexture(branding.logoPath, (logo) => {
		const canvas = texture.image as HTMLCanvasElement;
		const ctx = canvas.getContext("2d");
		const image = logo.image as HTMLImageElement;
		if (!ctx || !image.width || !image.height) return;
		const box = logoBox;
		ctx.fillStyle = colors.primary; ctx.fillRect(box.x, box.y, box.width, box.height);
		const scale = Math.min(box.width / image.width, box.height / image.height);
		ctx.drawImage(image, box.x + (box.width - image.width * scale) / 2, box.y + (box.height - image.height * scale) / 2, image.width * scale, image.height * scale);
		texture.needsUpdate = true;
	});
	return texture;
}

/** PlaneGeometry faces +Z; one half-turn makes text readable from the -Z entrance. */
export function frontPanel(resources: PavilionResources, map: THREE.Texture | null, width: number, height: number, position: [number, number, number], shade = 1) {
	const material = resources.track(new THREE.MeshBasicMaterial({ map, toneMapped: false }));
	// Match the painted shading on the ivory front faces, avoiding a visible rectangular label.
	material.color.setScalar(shade);
	const mesh = new THREE.Mesh(resources.track(new THREE.PlaneGeometry(width, height)), material);
	mesh.rotation.y = Math.PI; mesh.position.set(...position); mesh.userData.category = "architecture";
	return mesh;
}
