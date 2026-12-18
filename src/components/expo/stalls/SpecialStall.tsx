// import { RoundedBox, Text, useGLTF, useTexture } from "@react-three/drei";
// import { useEffect, useMemo } from "react";
// import * as THREE from "three";
// import type { StallVisualProps } from "../../../lib/expo/layout/stallTypes";

// const ZONES = [
// 	{
// 		suffix: "A",
// 		// title: "Agriculture\nInnovation",
// 		icon: "🌿",
// 		accent: "#3f9b2f",
// 	},
// 	{
// 		suffix: "B",
// 		// title: "Healthcare\nSolutions",
// 		icon: "✚",
// 		accent: "#2f7de1",
// 	},
// 	{
// 		suffix: "C",
// 		// title: "Education &\nSkill Development",
// 		icon: "🎓",
// 		accent: "#7a4de0",
// 	},
// 	{
// 		suffix: "D",
// 		// title: "Manufacturing\n& MSME",
// 		icon: "⚙",
// 		accent: "#e8742a",
// 	},
// 	{
// 		suffix: "E",
// 		// title: "Renewable\nEnergy",
// 		icon: "♻",
// 		accent: "#2fa86b",
// 	},
// ] as const;

// /* ------------------------------------------------------------------ */
// /* Texture helpers                                                     */
// /* ------------------------------------------------------------------ */
// function useCanvasTexture(
// 	w: number,
// 	h: number,
// 	draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
// 	deps: unknown[],
// ) {
// 	return useMemo(() => {
// 		const canvas = document.createElement("canvas");
// 		canvas.width = w;
// 		canvas.height = h;
// 		const ctx = canvas.getContext("2d")!;
// 		draw(ctx, w, h);
// 		const tex = new THREE.CanvasTexture(canvas);
// 		tex.colorSpace = THREE.SRGBColorSpace;
// 		tex.anisotropy = 8;
// 		tex.needsUpdate = true;
// 		return tex;
// 		// eslint-disable-next-line react-hooks/exhaustive-deps
// 	}, deps);
// }

// function useFloorTexture(width: number, depth: number) {
// 	const source = useTexture("/textures/stalls/floor_color.jpg");
// 	const texture = useMemo(() => {
// 		const floorTexture = source.clone();
// 		floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
// 		floorTexture.repeat.set(width / 0.65, depth / 0.65);
// 		floorTexture.colorSpace = THREE.SRGBColorSpace;
// 		floorTexture.anisotropy = 4;
// 		floorTexture.needsUpdate = true;
// 		return floorTexture;
// 	}, [source, width, depth]);

// 	useEffect(() => () => texture.dispose(), [texture]);
// 	return texture;
// }

// function useScreenTexture(accent: string) {
// 	return useCanvasTexture(
// 		512,
// 		288,
// 		(ctx, w, h) => {
// 			const g = ctx.createLinearGradient(0, 0, w, h);
// 			g.addColorStop(0, "#0b1530");
// 			g.addColorStop(0.5, accent);
// 			g.addColorStop(1, "#0b1530");
// 			ctx.fillStyle = g;
// 			ctx.fillRect(0, 0, w, h);
// 			ctx.strokeStyle = "rgba(255,255,255,0.7)";
// 			ctx.lineWidth = 4;
// 			ctx.beginPath();
// 			for (let x = 0; x <= w; x += 8) {
// 				const y = h / 2 + Math.sin(x * 0.04) * 40 * Math.sin(x * 0.008);
// 				x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
// 			}
// 			ctx.stroke();
// 		},
// 		[accent],
// 	);
// }

// function useGlowTexture(color: string) {
// 	return useCanvasTexture(
// 		256,
// 		64,
// 		(ctx, w, h) => {
// 			const g = ctx.createLinearGradient(0, 0, 0, h);
// 			g.addColorStop(0, color + "00");
// 			g.addColorStop(0.5, color);
// 			g.addColorStop(1, color + "00");
// 			ctx.fillStyle = g;
// 			ctx.fillRect(0, 0, w, h);
// 		},
// 		[color],
// 	);
// }

// /* Vertical wood slats. `lengthRepeat` = how many times it tiles along the partition length */
// function useWoodTexture(lengthRepeat: number) {
// 	const tex = useCanvasTexture(
// 		128,
// 		256,
// 		(ctx, w, h) => {
// 			ctx.fillStyle = "#a87a4c";
// 			ctx.fillRect(0, 0, w, h);
// 			for (let x = 0; x < w; x += 32) {
// 				ctx.fillStyle = x % 64 === 0 ? "#b98a58" : "#9a6d41";
// 				ctx.fillRect(x + 2, 0, 28, h);
// 				ctx.fillStyle = "rgba(0,0,0,0.4)";
// 				ctx.fillRect(x, 0, 2, h);
// 			}
// 			// soft top-to-bottom shading so it feels lit from above
// 			const shade = ctx.createLinearGradient(0, 0, 0, h);
// 			shade.addColorStop(0, "rgba(255,240,210,0.25)");
// 			shade.addColorStop(1, "rgba(0,0,0,0.18)");
// 			ctx.fillStyle = shade;
// 			ctx.fillRect(0, 0, w, h);
// 		},
// 		[],
// 	);
// 	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
// 	tex.repeat.set(lengthRepeat, 1);
// 	return tex;
// }

// function createFasciaShellShape(width: number, height: number) {
// 	const halfWidth = width / 2;
// 	const shape = new THREE.Shape();
// 	shape.moveTo(-halfWidth + 0.18, 0);
// 	shape.lineTo(halfWidth - 0.18, 0);
// 	shape.quadraticCurveTo(halfWidth, 0, halfWidth, 0.18);
// 	shape.lineTo(halfWidth, height * 0.76);
// 	shape.quadraticCurveTo(
// 		halfWidth,
// 		height * 0.94,
// 		halfWidth - 0.18,
// 		height * 0.94,
// 	);
// 	shape.lineTo(-halfWidth + 0.8, height);
// 	shape.quadraticCurveTo(
// 		-halfWidth + 0.1,
// 		height,
// 		-halfWidth + 0.08,
// 		height * 0.82,
// 	);
// 	shape.lineTo(-halfWidth, 0.2);
// 	shape.quadraticCurveTo(-halfWidth, 0, -halfWidth + 0.18, 0);
// 	shape.closePath();
// 	return shape;
// }

// function createFasciaPanelShape(width: number, height: number) {
// 	const halfWidth = width / 2;
// 	const base = height * 0.2;
// 	const shape = new THREE.Shape();
// 	shape.moveTo(-halfWidth + 0.2, base);
// 	shape.lineTo(halfWidth - 0.2, base);
// 	shape.lineTo(halfWidth - 0.2, height * 0.57);
// 	shape.bezierCurveTo(
// 		halfWidth - 0.85,
// 		height * 0.57,
// 		halfWidth - 1.1,
// 		height * 0.64,
// 		halfWidth - 1.42,
// 		height * 0.78,
// 	);
// 	shape.bezierCurveTo(
// 		halfWidth - 1.75,
// 		height * 0.91,
// 		halfWidth - 2,
// 		height * 0.91,
// 		halfWidth - 2.35,
// 		height * 0.91,
// 	);
// 	shape.lineTo(-halfWidth + 2.8, height * 0.91);
// 	shape.bezierCurveTo(
// 		-halfWidth + 2.25,
// 		height * 0.91,
// 		-halfWidth + 2,
// 		height * 0.84,
// 		-halfWidth + 1.68,
// 		height * 0.7,
// 	);
// 	shape.bezierCurveTo(
// 		-halfWidth + 1.36,
// 		height * 0.55,
// 		-halfWidth + 1.12,
// 		height * 0.57,
// 		-halfWidth + 0.72,
// 		height * 0.57,
// 	);
// 	shape.lineTo(-halfWidth + 0.2, height * 0.57);
// 	shape.closePath();
// 	return shape;
// }

// function createFasciaAccentShape(x: number, height: number) {
// 	const shape = new THREE.Shape();
// 	shape.moveTo(x, height * 0.58);
// 	shape.lineTo(x + 1.25, height * 0.94);
// 	shape.lineTo(x + 1.68, height * 0.94);
// 	shape.lineTo(x + 0.43, height * 0.58);
// 	shape.closePath();
// 	return shape;
// }

// function SpecialStallFascia({
// 	stallId,
// 	width,
// 	height,
// 	depth,
// }: {
// 	stallId: string;
// 	width: number;
// 	height: number;
// 	depth: number;
// }) {
// 	const fasciaHeight = Math.max(1.1, Math.min(1.45, height * 0.32));
// 	const shellWidth = width;
// 	const panelFrontZ = depth / 2 - 0.1;
// 	const boardStartZ = panelFrontZ - 0.19;

// 	const shellShape = useMemo(
// 		() => createFasciaShellShape(shellWidth, fasciaHeight),
// 		[shellWidth, fasciaHeight],
// 	);
// 	const panelShape = useMemo(
// 		() => createFasciaPanelShape(width, fasciaHeight),
// 		[width, fasciaHeight],
// 	);
// 	const shellGeometry = useMemo(
// 		() =>
// 			new THREE.ExtrudeGeometry(shellShape, {
// 				depth: 0.14,
// 				bevelEnabled: true,
// 				bevelSegments: 2,
// 				bevelSize: 0.025,
// 				bevelThickness: 0.025,
// 				curveSegments: 16,
// 				steps: 1,
// 			}),
// 		[shellShape],
// 	);
// 	const panelGeometry = useMemo(
// 		() =>
// 			new THREE.ExtrudeGeometry(panelShape, {
// 				depth: 0.08,
// 				bevelEnabled: true,
// 				bevelSegments: 3,
// 				bevelSize: 0.018,
// 				bevelThickness: 0.012,
// 				curveSegments: 16,
// 				steps: 1,
// 			}),
// 		[panelShape],
// 	);
// 	const accentGeometries = useMemo(
// 		() =>
// 			[width / 2 - 5.2, width / 2 - 4.25, width / 2 - 3.3].map(
// 				(x) =>
// 					new THREE.ExtrudeGeometry(
// 						createFasciaAccentShape(x, fasciaHeight),
// 						{
// 							depth: 0.02,
// 							bevelEnabled: false,
// 							steps: 1,
// 						},
// 					),
// 			),
// 		[width, fasciaHeight],
// 	);
// 	const emblemShape = useMemo(() => {
// 		const shape = new THREE.Shape();
// 		shape.moveTo(-0.17, 0.04);
// 		shape.lineTo(0, 0.16);
// 		shape.lineTo(0.17, 0.04);
// 		shape.closePath();
// 		return shape;
// 	}, []);

// 	const boardY = height + 0.01;
// 	const signY = boardY + fasciaHeight * 0.52;
// 	const sideBackZ = -depth / 2 + 0.08;
// 	const sideDepth = panelFrontZ - sideBackZ;
// 	const sideCenterZ = (panelFrontZ + sideBackZ) / 2;
// 	const sidePanelDepth = sideDepth - 0.18;
// 	const sideBoardY = boardY - 0.1;
// 	const accentColors = ["#0878e8", "#168ef0", "#43b5ff"] as const;

// 	return (
// 		<group>
// 			<mesh
// 				geometry={shellGeometry}
// 				position={[0, boardY - 0.1, boardStartZ + 0.025]}
// 			>
// 				<meshStandardMaterial
// 					color="#f4f6fa"
// 					roughness={0.32}
// 					metalness={0.02}
// 				/>
// 			</mesh>

// 			<mesh
// 				geometry={panelGeometry}
// 				position={[0, boardY - 0.1, panelFrontZ - 0.07]}
// 			>
// 				<meshStandardMaterial
// 					color="#0b1933"
// 					roughness={0.34}
// 					metalness={0.08}
// 				/>
// 			</mesh>

// 			{accentGeometries.map((geometry, index) => (
// 				<mesh
// 					key={`fascia-accent-${index}`}
// 					geometry={geometry}
// 					position={[0, boardY - 0.1, panelFrontZ + 0.005]}
// 				>
// 					<meshStandardMaterial
// 						color={accentColors[index]}
// 						roughness={0.3}
// 						metalness={0.12}
// 					/>
// 				</mesh>
// 			))}

// 			<group position={[-width * 0.36, signY, panelFrontZ + 0.035]}>
// 				<mesh position={[0, 0.03, 0]}>
// 					<shapeGeometry args={[emblemShape]} />
// 					<meshBasicMaterial
// 						color="#ffffff"
// 						toneMapped={false}
// 						side={THREE.DoubleSide}
// 					/>
// 				</mesh>
// 				{[-0.1, 0, 0.1].map((x) => (
// 					<mesh key={x} position={[x, -0.055, 0]}>
// 						<boxGeometry args={[0.025, 0.19, 0.018]} />
// 						<meshBasicMaterial color="#ffffff" toneMapped={false} />
// 					</mesh>
// 				))}
// 				<mesh position={[0, 0.045, 0]}>
// 					<boxGeometry args={[0.38, 0.025, 0.018]} />
// 					<meshBasicMaterial color="#ffffff" toneMapped={false} />
// 				</mesh>
// 				<mesh position={[0, -0.16, 0]}>
// 					<boxGeometry args={[0.38, 0.025, 0.018]} />
// 					<meshBasicMaterial color="#ffffff" toneMapped={false} />
// 				</mesh>
// 			</group>

// 			{[-width * 0.28, -width * 0.09].map((x, index) => (
// 				<mesh
// 					key={`fascia-divider-${index}`}
// 					position={[x, signY, panelFrontZ + 0.035]}
// 				>
// 					<boxGeometry args={[0.035, fasciaHeight * 0.4, 0.02]} />
// 					<meshBasicMaterial color="#ffffff" toneMapped={false} />
// 				</mesh>
// 			))}

// 			<Text
// 				position={[-width * 0.18, signY, panelFrontZ + 0.045]}
// 				fontSize={Math.min(0.75, fasciaHeight * 0.58, width * 0.038)}
// 				color="#ffffff"
// 				anchorX="center"
// 				anchorY="middle"
// 			>
// 				{stallId}
// 			</Text>
// 			<Text
// 				position={[width * 0.08, signY, panelFrontZ + 0.045]}
// 				fontSize={Math.min(0.42, fasciaHeight * 0.32, width * 0.03)}
// 				color="#f4f7ff"
// 				anchorX="center"
// 				anchorY="middle"
// 			>
// 				Government Pavilion
// 			</Text>

// 			{[-1, 1].map((side) => (
// 				<group key={`side-fascia-${side}`}>
// 					<RoundedBox
// 						args={[0.1, fasciaHeight, sideDepth]}
// 						radius={0.035}
// 						smoothness={3}
// 						position={[
// 							side * (width / 2 - 0.05),
// 							sideBoardY + fasciaHeight / 2,
// 							sideCenterZ,
// 						]}
// 					>
// 						<meshStandardMaterial
// 							color="#f4f6fa"
// 							roughness={0.32}
// 							metalness={0.02}
// 						/>
// 					</RoundedBox>
// 					<RoundedBox
// 						args={[0.01, fasciaHeight * 0.58, sidePanelDepth]}
// 						radius={0.004}
// 						smoothness={3}
// 						position={[
// 							side * (width / 2 - 0.005),
// 							sideBoardY + fasciaHeight * 0.52,
// 							sideCenterZ,
// 						]}
// 					>
// 						<meshStandardMaterial
// 							color="#0b1933"
// 							roughness={0.34}
// 							metalness={0.08}
// 						/>
// 					</RoundedBox>
// 					<mesh
// 						position={[
// 							side * (width / 2 - 0.005),
// 							sideBoardY + fasciaHeight * 0.72,
// 							sideCenterZ,
// 						]}
// 					>
// 						<boxGeometry args={[0.008, 0.025, sidePanelDepth * 0.48]} />
// 						<meshBasicMaterial color="#43b5ff" toneMapped={false} />
// 					</mesh>
// 				</group>
// 			))}
// 		</group>
// 	);
// }

// /* ------------------------------------------------------------------ */
// /* Props                                                               */
// /* ------------------------------------------------------------------ */
// function Plant({
// 	position,
// 	scale = 1,
// }: {
// 	position: [number, number, number];
// 	scale?: number;
// }) {
// 	const { scene } = useGLTF("/models/plant-draco.glb", "/draco/");

// 	return (
// 		<primitive
// 			object={scene.clone(true)}
// 			position={position}
// 			scale={scale}
// 		/>
// 	);
// }

// useGLTF.preload("/models/plant-draco.glb", "/draco/");

// function BrochureRack({ position }: { position: [number, number, number] }) {
// 	return (
// 		<group position={position} scale={1.3}>
// 			<mesh position={[0, 0.55, 0]}>
// 				<boxGeometry args={[0.04, 1.1, 0.04]} />
// 				<meshStandardMaterial color="#333" />
// 			</mesh>
// 			{[0, 1, 2].map((i) => (
// 				<mesh
// 					key={i}
// 					position={[0, 0.35 + i * 0.3, 0.06]}
// 					rotation={[-0.25, 0, 0]}
// 				>
// 					<boxGeometry args={[0.32, 0.24, 0.02]} />
// 					<meshStandardMaterial
// 						color={["#ffffff", "#e8f3e0", "#dbe9ff"][i]}
// 					/>
// 				</mesh>
// 			))}
// 		</group>
// 	);
// }

// /* ------------------------------------------------------------------ */
// /* One themed zone                                                     */
// /* ------------------------------------------------------------------ */
// function Zone({
// 	zone,
// 	stallId,
// 	x,
// 	zoneW,
// 	backZ,
// 	frontZ,
// 	topY,
// }: {
// 	zone: (typeof ZONES)[number];
// 	stallId: string;
// 	x: number;
// 	zoneW: number;
// 	backZ: number;
// 	frontZ: number;
// 	topY: number; // bottom edge of the front header
// }) {
// 	const screenTex = useScreenTexture(zone.accent);
// 	const panelH = topY - 0.1;
// 	const markerOffsetY = 0.3;
// 	const counterW = Math.min(zoneW * 0.72, 2.2) * 0.9;
// 	const screenW = Math.min(1.7, zoneW * 0.72);

// 	return (
// 		<group position={[x, 0, 0]}>
// 			{/* Plain white back-wall panel; zone artwork is rendered as 3D elements. */}
// 			<mesh position={[0, 0.1 + panelH - 2, backZ + 0.31]}>
// 				<planeGeometry args={[zoneW + 0.02, panelH]} />
// 				<meshStandardMaterial color="#f1f1f4" roughness={0.78} />
// 			</mesh>

// 			<Text
// 				position={[
// 					0,
// 					0.1 + panelH * 0.78 + markerOffsetY,
// 					backZ + 0.34,
// 				]}
// 				fontSize={0.45}
// 				color={zone.accent}
// 				anchorX="center"
// 				anchorY="middle"
// 			>
// 				{zone.icon}
// 			</Text>

// 			{/* Zone tag */}
// 			<RoundedBox
// 				args={[0.9, 0.28, 0.05]}
// 				radius={0.05}
// 				position={[0, topY - 0.25 + markerOffsetY, backZ + 0.36]}
// 			>
// 				<meshBasicMaterial color={zone.accent} toneMapped={false} />
// 			</RoundedBox>
// 			<Text
// 				position={[0, topY - 0.25 + markerOffsetY, backZ + 0.4]}
// 				fontSize={0.16}
// 				color="#fff"
// 				anchorX="center"
// 				anchorY="middle"
// 			>
// 				{`${stallId}-${zone.suffix}`}
// 			</Text>

// 			{/* Screen */}
// 			<mesh position={[0, 1.75 + markerOffsetY, backZ + 0.34]}>
// 				<boxGeometry args={[screenW + 1.4, screenW * 0.87, 0.04]} />
// 				<meshStandardMaterial color="#111" />
// 			</mesh>
// 			<mesh position={[0, 1.75 + markerOffsetY, backZ + 0.365]}>
// 				<planeGeometry args={[screenW - 0.08, screenW * 0.57 - 0.08]} />
// 				<meshBasicMaterial map={screenTex} toneMapped={false} />
// 			</mesh>

// 			{/* Counter */}
// 			<mesh position={[0.3, 0.45, frontZ - 0.5]}>
// 				<boxGeometry args={[counterW, 0.84, 0.6]} />
// 				<meshStandardMaterial color="#e8e8ea" roughness={0.55} />
// 			</mesh>
// 			<RoundedBox
// 				args={[counterW + 0.12, 0.08, 0.7]}
// 				radius={0.03}
// 				smoothness={3}
// 				position={[0.3, 0.88, frontZ - 0.5]}
// 			>
// 				<meshStandardMaterial color="#f5f5f7" roughness={0.3} />
// 			</RoundedBox>

// 			<BrochureRack position={[-zoneW / 2 + 0.4, 0, frontZ - 0.5]} />
// 		</group>
// 	);
// }

// /* ------------------------------------------------------------------ */
// /* Main stall                                                          */
// /* ------------------------------------------------------------------ */
// export default function SpecialStall({
// 	stall,
// 	rotationY,
// 	size,
// }: StallVisualProps) {
// 	const [width, height, depth] = size;
// 	const frontZ = depth / 2;
// 	const backZ = -depth / 2;
// 	const leftX = -width / 2;
// 	const rightX = width / 2;

// 	// Front header (sign band) hangs from the top of the stall
// 	const headerH = Math.max(0.9, Math.min(1.3, height * 0.22));
// 	const topY = height - headerH; // everything inside sits below this

// 	const woodTex = useWoodTexture(Math.max(2, Math.round(depth / 0.8)));
// 	const floorTex = useFloorTexture(width, depth);

// 	const innerW = width - 0.2;
// 	const zoneW = innerW / ZONES.length;
// 	const canopyWidth = Math.max(0.5, innerW - 0.04);
// 	const canopyDepth = Math.max(0.5, depth - 0.28);
// 	const canopyY = height - 0.13;
// 	const canopyLightDepth = 0.22;

// 	// partitions run from the back wall almost to the front edge
// 	const partFront = frontZ - 0.35;
// 	const partBack = backZ + 0.3;
// 	const partLen = partFront - partBack;
// 	const partCenterZ = (partFront + partBack) / 2;

// 	return (
// 		<group rotation={[0, rotationY, 0]}>
// 			{/* Platform */}
// 			<mesh position={[0, 0.04, 0]}>
// 				<boxGeometry args={[width, 0.08, depth]} />
// 				<meshStandardMaterial color="#2a2d36" />
// 			</mesh>
// 			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.081, 0]}>
// 				<planeGeometry args={[width, depth]} />
// 				<meshStandardMaterial map={floorTex} roughness={0.9} />
// 			</mesh>

// 			{/* Back wall (full height) */}
// 			<mesh position={[0, height / 2, backZ]}>
// 				<boxGeometry args={[width, height, 0.1]} />
// 				<meshStandardMaterial color="#eeeef0" />
// 			</mesh>

// 			{/* Side walls (full height) */}
// 			{[leftX + 0.05, rightX - 0.05].map((sx, i) => (
// 				<mesh key={i} position={[sx, height / 2, 0]}>
// 					<boxGeometry args={[0.1, height - 0.2, depth]} />
// 					<meshStandardMaterial color="#e4e4e7" />
// 				</mesh>
// 			))}

// 			{/* Finished canopy matches the small stalls: solid inset panel, trim and four framed lights. */}
// 			<mesh position={[0, canopyY, 0]}>
// 				<boxGeometry args={[canopyWidth, 0.06, canopyDepth]} />
// 				<meshStandardMaterial color="#F5F6F7" roughness={0.62} />
// 			</mesh>
// 			{[
// 				[
// 					canopyWidth,
// 					0.025,
// 					0.025,
// 					0,
// 					canopyY - 0.032,
// 					-canopyDepth / 2 + 0.02,
// 				],
// 				[
// 					canopyWidth,
// 					0.025,
// 					0.025,
// 					0,
// 					canopyY - 0.032,
// 					canopyDepth / 2 - 0.02,
// 				],
// 				[
// 					0.025,
// 					0.025,
// 					canopyDepth,
// 					-canopyWidth / 2 + 0.0125,
// 					canopyY - 0.032,
// 					0,
// 				],
// 				[
// 					0.025,
// 					0.025,
// 					canopyDepth,
// 					canopyWidth / 2 - 0.0125,
// 					canopyY - 0.032,
// 					0,
// 				],
// 			].map(([sx, sy, sz, x, y, z], index) => (
// 				<mesh key={`canopy-trim-${index}`} position={[x, y, z]}>
// 					<boxGeometry args={[sx, sy, sz]} />
// 					<meshStandardMaterial color="#BFC1B9" roughness={0.5} />
// 				</mesh>
// 			))}
// 			{ZONES.flatMap((_, zoneIndex) =>
// 				[-0.24, 0.24].flatMap((zf) =>
// 					[-0.25, 0.25].map((xf) => {
// 						const zoneCenterX =
// 							leftX + 0.1 + zoneW * (zoneIndex + 0.5);
// 						const x = zoneCenterX + xf * zoneW;
// 						const z = zf * canopyDepth;
// 						const lightY = canopyY - 0.0315;
// 						const lightWidth = Math.min(0.42, zoneW * 0.22);
// 						const key = `canopy-light-${zoneIndex}-${zf}-${xf}`;

// 						return (
// 							<group key={key}>
// 								<mesh position={[x, lightY, z]}>
// 									<boxGeometry
// 										args={[
// 											lightWidth + 0.06,
// 											0.025,
// 											canopyLightDepth + 0.06,
// 										]}
// 									/>
// 									<meshStandardMaterial
// 										color="#BFC1B9"
// 										roughness={0.5}
// 									/>
// 								</mesh>
// 								<mesh position={[x, lightY - 0.015, z]}>
// 									<boxGeometry
// 										args={[
// 											lightWidth,
// 											0.008,
// 											canopyLightDepth,
// 										]}
// 									/>
// 									<meshBasicMaterial
// 										color="#FFF3C4"
// 										toneMapped={false}
// 									/>
// 								</mesh>
// 							</group>
// 						);
// 					}),
// 				),
// 			)}

// 			<SpecialStallFascia
// 				stallId={stall.id}
// 				width={width}
// 				height={height}
// 				depth={depth}
// 			/>

// 			{/* Zones */}
// 			{ZONES.map((zone, i) => (
// 				<Zone
// 					key={zone.suffix}
// 					zone={zone}
// 					stallId={stall.id}
// 					x={leftX + 0.1 + zoneW * (i + 0.5)}
// 					zoneW={zoneW}
// 					backZ={backZ}
// 					frontZ={frontZ}
// 					topY={topY}
// 				/>
// 			))}

// 			{/* Full-depth partition walls between zones */}
// 			{Array.from({ length: ZONES.length - 1 }).map((_, i) => {
// 				const px = leftX + 0.1 + zoneW * (i + 1);
// 				const accent = ZONES[i + 1].accent;
// 				return (
// 					<group key={i} position={[px, 0, partCenterZ]}>
// 						{/* wood-slat wall, floor to ceiling */}
// 						<mesh position={[0, (height - 0.12) / 2, 0]}>
// 							<boxGeometry
// 								args={[0.12, height - 0.12, partLen]}
// 							/>
// 							<meshStandardMaterial
// 								map={woodTex}
// 								roughness={0.7}
// 							/>
// 						</mesh>
// 						<mesh
// 							position={[-0.061, (height - 0.12) / 2, 0]}
// 							rotation={[0, -Math.PI / 2, 0]}
// 						>
// 							<planeGeometry args={[partLen, height - 0.12]} />
// 							<meshStandardMaterial
// 								color="#f1f1f4"
// 								roughness={0.78}
// 							/>
// 						</mesh>
// 					</group>
// 				);
// 			})}

// 			{/* Plants at both ends */}
// 			<Plant position={[leftX + 0.7, 1.1, frontZ - 0.5]} scale={2} />
// 			<Plant position={[rightX - 0.7, 1.1, frontZ - 0.5]} scale={2} />
// 		</group>
// 	);
// }

import { RoundedBox, Text, useGLTF, useTexture } from "@react-three/drei";
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import type { StallVisualProps } from "../../../lib/expo/layout/stallTypes";

type V3 = [number, number, number];

const ZONES = [
	{ suffix: "A", icon: "🌿", accent: "#3f9b2f" },
	{ suffix: "B", icon: "✚", accent: "#2f7de1" },
	{ suffix: "C", icon: "🎓", accent: "#7a4de0" },
	{ suffix: "D", icon: "⚙", accent: "#e8742a" },
	{ suffix: "E", icon: "♻", accent: "#2fa86b" },
] as const;

type Zone = (typeof ZONES)[number];

/* ------------------------------------------------------------------ */
/* Shared resources (created once, reused by every stall)              */
/* ------------------------------------------------------------------ */
const cache = new Map<string, unknown>();
function shared<T>(key: string, make: () => T): T {
	let v = cache.get(key) as T | undefined;
	if (v === undefined) {
		v = make();
		cache.set(key, v);
	}
	return v;
}

// One unit box reused by every plain box mesh (sized via `scale`).
const BOX = new THREE.BoxGeometry(1, 1, 1);

const std = (color: string, roughness = 0.5, metalness = 0) =>
	new THREE.MeshStandardMaterial({ color, roughness, metalness });
const basic = (color: string) =>
	new THREE.MeshBasicMaterial({ color, toneMapped: false });

const M = {
	platform: std("#2a2d36", 1),
	backWall: std("#eeeef0", 1),
	sideWall: std("#e4e4e7", 1),
	canopy: std("#F5F6F7", 0.62),
	trim: std("#BFC1B9", 0.5),
	light: basic("#FFF3C4"),
	panel: std("#f1f1f4", 0.78),
	bezel: std("#111111", 1),
	counter: std("#e8e8ea", 0.55),
	counterTop: std("#f5f5f7", 0.3),
	fasciaWhite: std("#f4f6fa", 0.32, 0.02),
	fasciaNavy: std("#0b1933", 0.34, 0.08),
	fasciaAccent: [
		std("#0878e8", 0.3, 0.12),
		std("#168ef0", 0.3, 0.12),
		std("#43b5ff", 0.3, 0.12),
	],
	white: basic("#ffffff"),
	sky: basic("#43b5ff"),
	emblem: new THREE.MeshBasicMaterial({
		color: "#ffffff",
		toneMapped: false,
		side: THREE.DoubleSide,
	}),
	rackPole: std("#333333", 0.7),
	brochure: ["#ffffff", "#e8f3e0", "#dbe9ff"].map((c) => std(c, 0.7)),
};

/* ------------------------------------------------------------------ */
/* Texture / material factories (cached)                               */
/* ------------------------------------------------------------------ */
function makeCanvasTexture(
	w: number,
	h: number,
	draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	draw(canvas.getContext("2d")!, w, h);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

function getScreenMaterial(accent: string) {
	return shared(`screen:${accent}`, () => {
		const map = makeCanvasTexture(512, 288, (ctx, w, h) => {
			const g = ctx.createLinearGradient(0, 0, w, h);
			g.addColorStop(0, "#0b1530");
			g.addColorStop(0.5, accent);
			g.addColorStop(1, "#0b1530");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, w, h);
			ctx.strokeStyle = "rgba(255,255,255,0.7)";
			ctx.lineWidth = 4;
			ctx.beginPath();
			for (let x = 0; x <= w; x += 8) {
				const y = h / 2 + Math.sin(x * 0.04) * 40 * Math.sin(x * 0.008);
				if (x === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
		});
		return new THREE.MeshBasicMaterial({ map, toneMapped: false });
	});
}

// Emoji/symbol glyphs are drawn to a canvas (troika's default font has no emoji).
function getIconMaterial(zone: Zone) {
	return shared(`icon:${zone.suffix}`, () => {
		const map = makeCanvasTexture(128, 128, (ctx, w, h) => {
			ctx.clearRect(0, 0, w, h);
			ctx.font =
				"88px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji','Segoe UI Symbol',sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillStyle = zone.accent;
			ctx.fillText(zone.icon, w / 2, h / 2 + 6);
		});
		return new THREE.MeshBasicMaterial({
			map,
			transparent: true,
			depthWrite: false,
			toneMapped: false,
		});
	});
}

function getTagMaterial(accent: string) {
	return shared(`tag:${accent}`, () => basic(accent));
}

/* Vertical wood slats. `repeat` = tiles along the partition length */
function getWoodMaterial(repeat: number) {
	return shared(`wood:${repeat}`, () => {
		const map = makeCanvasTexture(128, 256, (ctx, w, h) => {
			ctx.fillStyle = "#a87a4c";
			ctx.fillRect(0, 0, w, h);
			for (let x = 0; x < w; x += 32) {
				ctx.fillStyle = x % 64 === 0 ? "#b98a58" : "#9a6d41";
				ctx.fillRect(x + 2, 0, 28, h);
				ctx.fillStyle = "rgba(0,0,0,0.4)";
				ctx.fillRect(x, 0, 2, h);
			}
			const shade = ctx.createLinearGradient(0, 0, 0, h);
			shade.addColorStop(0, "rgba(255,240,210,0.25)");
			shade.addColorStop(1, "rgba(0,0,0,0.18)");
			ctx.fillStyle = shade;
			ctx.fillRect(0, 0, w, h);
		});
		map.wrapS = map.wrapT = THREE.RepeatWrapping;
		map.repeat.set(repeat, 1);
		return new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
	});
}

// Floor material shared by every stall with the same footprint.
function useFloorMaterial(width: number, depth: number) {
	const source = useTexture("/textures/stalls/floor_color.jpg");
	return useMemo(
		() =>
			shared(`floor:${width.toFixed(3)}x${depth.toFixed(3)}`, () => {
				const t = source.clone();
				t.wrapS = t.wrapT = THREE.RepeatWrapping;
				t.repeat.set(width / 0.65, depth / 0.65);
				t.colorSpace = THREE.SRGBColorSpace;
				t.anisotropy = 4;
				t.needsUpdate = true;
				return new THREE.MeshStandardMaterial({
					map: t,
					roughness: 0.9,
				});
			}),
		[source, width, depth],
	);
}

/* Build a geometry once per deps and dispose it on unmount. */
function useGeometry<T extends THREE.BufferGeometry>(
	factory: () => T,
	deps: unknown[],
) {
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const geometry = useMemo(factory, deps);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return geometry;
}

/* Plain box using the shared unit geometry. */
function Box({
	size,
	position,
	material,
}: {
	size: V3;
	position: V3;
	material: THREE.Material;
}) {
	return (
		<mesh
			geometry={BOX}
			material={material}
			position={position}
			scale={size}
		/>
	);
}

/* ------------------------------------------------------------------ */
/* Fascia shapes                                                       */
/* ------------------------------------------------------------------ */
function createFasciaShellShape(width: number, height: number) {
	const halfWidth = width / 2;
	const shape = new THREE.Shape();
	shape.moveTo(-halfWidth + 0.18, 0);
	shape.lineTo(halfWidth - 0.18, 0);
	shape.quadraticCurveTo(halfWidth, 0, halfWidth, 0.18);
	shape.lineTo(halfWidth, height * 0.76);
	shape.quadraticCurveTo(
		halfWidth,
		height * 0.94,
		halfWidth - 0.18,
		height * 0.94,
	);
	shape.lineTo(-halfWidth + 0.8, height);
	shape.quadraticCurveTo(
		-halfWidth + 0.1,
		height,
		-halfWidth + 0.08,
		height * 0.82,
	);
	shape.lineTo(-halfWidth, 0.2);
	shape.quadraticCurveTo(-halfWidth, 0, -halfWidth + 0.18, 0);
	shape.closePath();
	return shape;
}

function createFasciaPanelShape(width: number, height: number) {
	const halfWidth = width / 2;
	const base = height * 0.2;
	const shape = new THREE.Shape();
	shape.moveTo(-halfWidth + 0.2, base);
	shape.lineTo(halfWidth - 0.2, base);
	shape.lineTo(halfWidth - 0.2, height * 0.57);
	shape.bezierCurveTo(
		halfWidth - 0.85,
		height * 0.57,
		halfWidth - 1.1,
		height * 0.64,
		halfWidth - 1.42,
		height * 0.78,
	);
	shape.bezierCurveTo(
		halfWidth - 1.75,
		height * 0.91,
		halfWidth - 2,
		height * 0.91,
		halfWidth - 2.35,
		height * 0.91,
	);
	shape.lineTo(-halfWidth + 2.8, height * 0.91);
	shape.bezierCurveTo(
		-halfWidth + 2.25,
		height * 0.91,
		-halfWidth + 2,
		height * 0.84,
		-halfWidth + 1.68,
		height * 0.7,
	);
	shape.bezierCurveTo(
		-halfWidth + 1.36,
		height * 0.55,
		-halfWidth + 1.12,
		height * 0.57,
		-halfWidth + 0.72,
		height * 0.57,
	);
	shape.lineTo(-halfWidth + 0.2, height * 0.57);
	shape.closePath();
	return shape;
}

function createFasciaAccentShape(x: number, height: number) {
	const shape = new THREE.Shape();
	shape.moveTo(x, height * 0.58);
	shape.lineTo(x + 1.25, height * 0.94);
	shape.lineTo(x + 1.68, height * 0.94);
	shape.lineTo(x + 0.43, height * 0.58);
	shape.closePath();
	return shape;
}

const EMBLEM_GEOMETRY = (() => {
	const shape = new THREE.Shape();
	shape.moveTo(-0.17, 0.04);
	shape.lineTo(0, 0.16);
	shape.lineTo(0.17, 0.04);
	shape.closePath();
	return new THREE.ShapeGeometry(shape);
})();

const SpecialStallFascia = memo(function SpecialStallFascia({
	stallId,
	width,
	height,
	depth,
}: {
	stallId: string;
	width: number;
	height: number;
	depth: number;
}) {
	const fasciaHeight = Math.max(1.1, Math.min(1.45, height * 0.32));
	const panelFrontZ = depth / 2 - 0.1;
	const boardStartZ = panelFrontZ - 0.19;

	const shellGeometry = useGeometry(
		() =>
			new THREE.ExtrudeGeometry(
				createFasciaShellShape(width, fasciaHeight),
				{
					depth: 0.14,
					bevelEnabled: true,
					bevelSegments: 2,
					bevelSize: 0.025,
					bevelThickness: 0.025,
					curveSegments: 16,
					steps: 1,
				},
			),
		[width, fasciaHeight],
	);
	const panelGeometry = useGeometry(
		() =>
			new THREE.ExtrudeGeometry(
				createFasciaPanelShape(width, fasciaHeight),
				{
					depth: 0.08,
					bevelEnabled: true,
					bevelSegments: 3,
					bevelSize: 0.018,
					bevelThickness: 0.012,
					curveSegments: 16,
					steps: 1,
				},
			),
		[width, fasciaHeight],
	);
	const accentGeometries = useMemo(
		() =>
			[width / 2 - 5.2, width / 2 - 4.25, width / 2 - 3.3].map(
				(x) =>
					new THREE.ExtrudeGeometry(
						createFasciaAccentShape(x, fasciaHeight),
						{ depth: 0.02, bevelEnabled: false, steps: 1 },
					),
			),
		[width, fasciaHeight],
	);
	useEffect(
		() => () => accentGeometries.forEach((g) => g.dispose()),
		[accentGeometries],
	);

	const boardY = height + 0.01;
	const signY = boardY + fasciaHeight * 0.52;
	const sideBackZ = -depth / 2 + 0.08;
	const sideDepth = panelFrontZ - sideBackZ;
	const sideCenterZ = (panelFrontZ + sideBackZ) / 2;
	const sidePanelDepth = sideDepth - 0.18;
	const sideBoardY = boardY - 0.1;

	return (
		<group>
			<mesh
				geometry={shellGeometry}
				material={M.fasciaWhite}
				position={[0, boardY - 0.1, boardStartZ + 0.025]}
			/>
			<mesh
				geometry={panelGeometry}
				material={M.fasciaNavy}
				position={[0, boardY - 0.1, panelFrontZ - 0.07]}
			/>
			{accentGeometries.map((geometry, index) => (
				<mesh
					key={index}
					geometry={geometry}
					material={M.fasciaAccent[index]}
					position={[0, boardY - 0.1, panelFrontZ + 0.005]}
				/>
			))}

			{/* Emblem */}
			<group position={[-width * 0.36, signY, panelFrontZ + 0.035]}>
				<mesh
					geometry={EMBLEM_GEOMETRY}
					material={M.emblem}
					position={[0, 0.03, 0]}
				/>
				{[-0.1, 0, 0.1].map((x) => (
					<Box
						key={x}
						size={[0.025, 0.19, 0.018]}
						position={[x, -0.055, 0]}
						material={M.white}
					/>
				))}
				<Box
					size={[0.38, 0.025, 0.018]}
					position={[0, 0.045, 0]}
					material={M.white}
				/>
				<Box
					size={[0.38, 0.025, 0.018]}
					position={[0, -0.16, 0]}
					material={M.white}
				/>
			</group>

			{[-width * 0.28, -width * 0.09].map((x, index) => (
				<Box
					key={index}
					size={[0.035, fasciaHeight * 0.4, 0.02]}
					position={[x, signY, panelFrontZ + 0.035]}
					material={M.white}
				/>
			))}

			<Text
				position={[-width * 0.18, signY, panelFrontZ + 0.045]}
				fontSize={Math.min(0.75, fasciaHeight * 0.58, width * 0.038)}
				color="#ffffff"
				anchorX="center"
				anchorY="middle"
			>
				{stallId}
			</Text>
			<Text
				position={[width * 0.08, signY, panelFrontZ + 0.045]}
				fontSize={Math.min(0.42, fasciaHeight * 0.32, width * 0.03)}
				color="#f4f7ff"
				anchorX="center"
				anchorY="middle"
			>
				Government Pavilion
			</Text>

			{[-1, 1].map((side) => (
				<group key={side}>
					<RoundedBox
						args={[0.1, fasciaHeight, sideDepth]}
						radius={0.035}
						smoothness={2}
						material={M.fasciaWhite}
						position={[
							side * (width / 2 - 0.05),
							sideBoardY + fasciaHeight / 2,
							sideCenterZ,
						]}
					/>
					<Box
						size={[0.01, fasciaHeight * 0.58, sidePanelDepth]}
						position={[
							side * (width / 2 + 0.006),
							sideBoardY + fasciaHeight * 0.52,
							sideCenterZ,
						]}
						material={M.fasciaNavy}
					/>
					<Box
						size={[0.008, 0.025, sidePanelDepth * 0.48]}
						position={[
							side * (width / 2 + 0.016),
							sideBoardY + fasciaHeight * 0.72,
							sideCenterZ,
						]}
						material={M.sky}
					/>
				</group>
			))}
		</group>
	);
});

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */
const PLANT_URL = "/models/plant-draco.glb";
const DRACO_URL = "/draco/";

const Plant = memo(function Plant({
	position,
	scale = 1,
}: {
	position: V3;
	scale?: number;
}) {
	const { scene } = useGLTF(PLANT_URL, DRACO_URL);
	// Clone once (previously re-cloned on every render).
	const clone = useMemo(() => scene.clone(true), [scene]);
	return <primitive object={clone} position={position} scale={scale} />;
});

useGLTF.preload(PLANT_URL, DRACO_URL);

const BrochureRack = memo(function BrochureRack({
	position,
}: {
	position: V3;
}) {
	return (
		<group position={position} scale={1.5}>
			<Box
				size={[0.04, 1.1, 0.04]}
				position={[0, 0.55, 0]}
				material={M.rackPole}
			/>
			{[0, 1, 2].map((i) => (
				<mesh
					key={i}
					geometry={BOX}
					material={M.brochure[i]}
					position={[0, 0.35 + i * 0.3, 0.06]}
					rotation={[-0.25, 0, 0]}
					scale={[0.32, 0.24, 0.02]}
				/>
			))}
		</group>
	);
});

/* ------------------------------------------------------------------ */
/* Canopy lights (2 instanced draw calls instead of 40 meshes)         */
/* ------------------------------------------------------------------ */
function CanopyLights({
	positions,
	lightWidth,
	lightDepth,
	y,
}: {
	positions: [number, number][];
	lightWidth: number;
	lightDepth: number;
	y: number;
}) {
	const frameRef = useRef<THREE.InstancedMesh>(null);
	const glowRef = useRef<THREE.InstancedMesh>(null);

	useLayoutEffect(() => {
		const dummy = new THREE.Object3D();
		positions.forEach(([x, z], i) => {
			dummy.position.set(x, y, z);
			dummy.scale.set(lightWidth + 0.06, 0.025, lightDepth + 0.06);
			dummy.updateMatrix();
			frameRef.current?.setMatrixAt(i, dummy.matrix);

			dummy.position.set(x, y - 0.015, z);
			dummy.scale.set(lightWidth, 0.008, lightDepth);
			dummy.updateMatrix();
			glowRef.current?.setMatrixAt(i, dummy.matrix);
		});
		for (const m of [frameRef.current, glowRef.current]) {
			if (m) m.instanceMatrix.needsUpdate = true;
		}
	}, [positions, lightWidth, lightDepth, y]);

	return (
		<>
			<instancedMesh
				ref={frameRef}
				args={[BOX, M.trim, positions.length]}
				frustumCulled={false}
			/>
			<instancedMesh
				ref={glowRef}
				args={[BOX, M.light, positions.length]}
				frustumCulled={false}
			/>
		</>
	);
}

/* ------------------------------------------------------------------ */
/* One themed zone                                                     */
/* ------------------------------------------------------------------ */
const ZoneView = memo(function ZoneView({
	zone,
	stallId,
	x,
	zoneW,
	backZ,
	frontZ,
	topY,
	counterW,
	counterTopGeometry,
}: {
	zone: Zone;
	stallId: string;
	x: number;
	zoneW: number;
	backZ: number;
	frontZ: number;
	topY: number;
	counterW: number;
	counterTopGeometry: THREE.BufferGeometry;
}) {
	const panelH = topY - 0.1;
	const markerOffsetY = 0.4;
	const screenW = Math.min(1.9, zoneW * 0.72);
	// 16:9 display that matches the 512x288 texture
	const displayW = screenW - 0.08;
	const displayH = (displayW * 9) / 16;
	const screenY = 1.75 + markerOffsetY;

	return (
		<group position={[x, 0, 0]}>
			{/* Zone icon (canvas texture instead of troika emoji text) */}
			<mesh
				material={getIconMaterial(zone)}
				position={[
					0,
					0.1 + panelH * 0.78 + markerOffsetY,
					backZ + 0.34,
				]}
			>
				<planeGeometry args={[0.5, 0.5]} />
			</mesh>

			{/* Zone tag */}
			<Box
				size={[0.9, 0.28, 0.05]}
				position={[0, topY - 0.25 + markerOffsetY, backZ + 0.36]}
				material={getTagMaterial(zone.accent)}
			/>
			<Text
				position={[0, topY - 0.25 + markerOffsetY, backZ + 0.4]}
				fontSize={0.16}
				color="#fff"
				anchorX="center"
				anchorY="middle"
			>
				{`${stallId}-${zone.suffix}`}
			</Text>

			{/* Screen: bezel now actually frames the display */}
			<Box
				size={[displayW + 0.1, displayH + 0.1, 0.04]}
				position={[0, screenY, backZ + 0.34]}
				material={M.bezel}
			/>
			<mesh
				material={getScreenMaterial(zone.accent)}
				position={[0, screenY, backZ + 0.365]}
			>
				<planeGeometry args={[displayW, displayH]} />
			</mesh>

			{/* Counter */}
			<Box
				size={[counterW, 0.84, 0.6]}
				position={[0.3, 0.45, frontZ - 0.5]}
				material={M.counter}
			/>
			<mesh
				geometry={counterTopGeometry}
				material={M.counterTop}
				position={[0.3, 0.88, frontZ - 0.5]}
			/>

			<BrochureRack position={[-zoneW / 2 + 0.4, 0, frontZ - 0.5]} />
		</group>
	);
});

/* ------------------------------------------------------------------ */
/* Main stall                                                          */
/* ------------------------------------------------------------------ */
function SpecialStall({ stall, rotationY, size }: StallVisualProps) {
	const [width, height, depth] = size;
	const frontZ = depth / 2;
	const backZ = -depth / 2;
	const leftX = -width / 2;
	const rightX = width / 2;

	const headerH = Math.max(0.9, Math.min(1.3, height * 0.22));
	const topY = height - headerH;

	const woodMat = getWoodMaterial(Math.max(2, Math.round(depth / 0.8)));
	const floorMat = useFloorMaterial(width, depth);

	const innerW = width - 0.2;
	const zoneW = innerW / ZONES.length;
	const canopyWidth = Math.max(0.5, innerW - 0.04);
	const canopyDepth = Math.max(0.5, depth - 0.28);
	const canopyY = height - 0.13;
	const lightY = canopyY - 0.0315;
	const lightWidth = Math.min(0.42, zoneW * 0.22);
	const lightDepth = 0.22;

	const counterW = Math.min(zoneW * 0.72, 2.2) * 0.7;
	const counterTopGeometry = useGeometry(
		() => new RoundedBoxGeometry(counterW + 0.12, 0.08, 0.7, 3, 0.03),
		[counterW],
	);

	const lightPositions = useMemo(() => {
		const out: [number, number][] = [];
		ZONES.forEach((_, zi) => {
			const cx = leftX + 0.1 + zoneW * (zi + 0.5);
			for (const zf of [-0.24, 0.24])
				for (const xf of [-0.25, 0.25])
					out.push([cx + xf * zoneW, zf * canopyDepth]);
		});
		return out;
	}, [leftX, zoneW, canopyDepth]);

	// partitions run from the back wall almost to the front edge
	const partFront = frontZ - 0.35;
	const partBack = backZ + 0.3;
	const partLen = partFront - partBack;
	const partCenterZ = (partFront + partBack) / 2;
	const partH = height - 0.12;

	// One white back panel for the whole stall (was 5 identical planes).
	// Fixed: the old centre (0.1 + panelH - 2) pushed the panel below the floor.
	const panelH = topY - 0.1;

	return (
		<group rotation={[0, rotationY, 0]}>
			{/* Platform */}
			<Box
				size={[width, 0.08, depth]}
				position={[0, 0.04, 0]}
				material={M.platform}
			/>
			<mesh
				rotation={[-Math.PI / 2, 0, 0]}
				position={[0, 0.081, 0]}
				material={floorMat}
			>
				<planeGeometry args={[width, depth]} />
			</mesh>

			{/* Back wall */}
			<Box
				size={[width, height, 0.1]}
				position={[0, height / 2, backZ]}
				material={M.backWall}
			/>
			<mesh
				material={M.panel}
				position={[0, 0.1 + panelH / 2, backZ + 0.31]}
			>
				<planeGeometry args={[innerW + 0.02, panelH]} />
			</mesh>

			{/* Side walls */}
			{[leftX + 0.05, rightX - 0.05].map((sx) => (
				<Box
					key={sx}
					size={[0.1, height - 0.2, depth - 0.16]}
					position={[sx, height / 2, 0]}
					material={M.sideWall}
				/>
			))}

			{/* Canopy */}
			<Box
				size={[canopyWidth, 0.06, canopyDepth]}
				position={[0, canopyY, 0]}
				material={M.canopy}
			/>
			<Box
				size={[canopyWidth, 0.025, 0.025]}
				position={[0, canopyY - 0.032, -canopyDepth / 2 + 0.02]}
				material={M.trim}
			/>
			<Box
				size={[canopyWidth, 0.025, 0.025]}
				position={[0, canopyY - 0.032, canopyDepth / 2 - 0.02]}
				material={M.trim}
			/>
			<Box
				size={[0.025, 0.025, canopyDepth]}
				position={[-canopyWidth / 2 + 0.0125, canopyY - 0.032, 0]}
				material={M.trim}
			/>
			<Box
				size={[0.025, 0.025, canopyDepth]}
				position={[canopyWidth / 2 - 0.0125, canopyY - 0.032, 0]}
				material={M.trim}
			/>
			<CanopyLights
				positions={lightPositions}
				lightWidth={lightWidth}
				lightDepth={lightDepth}
				y={lightY}
			/>

			<SpecialStallFascia
				stallId={stall.id}
				width={width}
				height={height}
				depth={depth}
			/>

			{/* Zones */}
			{ZONES.map((zone, i) => (
				<ZoneView
					key={zone.suffix}
					zone={zone}
					stallId={stall.id}
					x={leftX + 0.1 + zoneW * (i + 0.5)}
					zoneW={zoneW}
					backZ={backZ}
					frontZ={frontZ}
					topY={topY}
					counterW={counterW}
					counterTopGeometry={counterTopGeometry}
				/>
			))}

			{/* Partition walls between zones */}
			{Array.from({ length: ZONES.length - 1 }).map((_, i) => (
				<group
					key={i}
					position={[leftX + 0.1 + zoneW * (i + 1), 0, partCenterZ]}
				>
					<Box
						size={[0.12, partH, partLen]}
						position={[0, partH / 2, 0]}
						material={woodMat}
					/>
					{/* white face toward the zone on the left; offset avoids z-fighting */}
					<mesh
						material={M.panel}
						position={[-0.072, partH / 2, 0]}
						rotation={[0, -Math.PI / 2, 0]}
					>
						<planeGeometry args={[partLen, partH]} />
					</mesh>
				</group>
			))}

			{/* Plants at both ends */}
			<Plant position={[leftX + 0.7, 1.1, frontZ - 0.5]} scale={2} />
			<Plant position={[rightX - 0.7, 1.1, frontZ - 0.5]} scale={2} />
		</group>
	);
}

export default memo(SpecialStall);
