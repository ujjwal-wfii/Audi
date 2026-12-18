import * as THREE from "three";

export type DemoScreenConfig = {
	tag: string;
	title: string;
	subtitle: string;
	accentHex?: string;
	mode?: "tablet" | "wall";
};

export function createDemoScreenTexture({
	tag,
	title,
	subtitle,
	accentHex = "#ffd9a0",
	mode = "tablet",
}: DemoScreenConfig) {
	if (typeof document === "undefined") return null;

	const canvas = document.createElement("canvas");
	canvas.width = mode === "wall" ? 1024 : 512;
	canvas.height = mode === "wall" ? 576 : 340;
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("Unable to create an Innovation Pavilion screen texture.");
	}

	const width = canvas.width;
	const height = canvas.height;
	const gradient = context.createLinearGradient(0, 0, width, height);
	gradient.addColorStop(0, "#0f172a");
	gradient.addColorStop(0.55, "#1e293b");
	gradient.addColorStop(1, "#111827");
	context.fillStyle = gradient;
	context.fillRect(0, 0, width, height);

	context.strokeStyle = "rgba(255, 255, 255, 0.05)";
	context.lineWidth = 1;
	const gridStep = mode === "wall" ? 48 : 32;
	for (let x = gridStep; x < width; x += gridStep) {
		context.beginPath();
		context.moveTo(x, 0);
		context.lineTo(x, height);
		context.stroke();
	}
	for (let y = gridStep; y < height; y += gridStep) {
		context.beginPath();
		context.moveTo(0, y);
		context.lineTo(width, y);
		context.stroke();
	}

	const orb = context.createRadialGradient(
		width * 0.78,
		height * 0.45,
		10,
		width * 0.78,
		height * 0.45,
		width * 0.34,
	);
	orb.addColorStop(0, `${accentHex}55`);
	orb.addColorStop(1, "rgba(15, 23, 42, 0)");
	context.fillStyle = orb;
	context.fillRect(0, 0, width, height);

	context.fillStyle = accentHex;
	context.fillRect(width * 0.06, height * 0.14, mode === "wall" ? 8 : 5, height * 0.72);
	context.textAlign = "left";
	context.textBaseline = "top";
	context.font = `700 ${mode === "wall" ? 22 : 14}px Arial, sans-serif`;
	context.fillText(tag.toUpperCase(), width * 0.09, height * 0.15);
	context.fillStyle = "#f8fafc";
	context.font = `700 ${mode === "wall" ? 48 : 28}px Arial, sans-serif`;
	context.fillText(title, width * 0.09, height * 0.27);
	context.fillStyle = "#cbd5e1";
	context.font = `400 ${mode === "wall" ? 24 : 15}px Arial, sans-serif`;
	context.fillText(subtitle, width * 0.09, height * 0.45);

	const barY = height * 0.66;
	const barWidths = [0.46, 0.34, 0.52];
	barWidths.forEach((barWidth, index) => {
		const barHeight = mode === "wall" ? 12 : 7;
		const barOffset = mode === "wall" ? 26 : 16;
		context.fillStyle = "rgba(255, 255, 255, 0.12)";
		context.fillRect(
			width * 0.09,
			barY + index * barOffset,
			width * 0.54,
			barHeight,
		);
		context.fillStyle =
			index === 0 ? accentHex : "rgba(255, 255, 255, 0.45)";
		context.fillRect(
			width * 0.09,
			barY + index * barOffset,
			width * barWidth,
			barHeight,
		);
	});

	context.strokeStyle = accentHex;
	context.lineWidth = mode === "wall" ? 3 : 2;
	context.beginPath();
	context.arc(width * 0.8, height * 0.5, height * 0.24, 0, Math.PI * 2);
	context.stroke();
	context.strokeStyle = "rgba(255, 255, 255, 0.35)";
	context.beginPath();
	context.arc(width * 0.8, height * 0.5, height * 0.15, 0, Math.PI * 2);
	context.stroke();

	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}
