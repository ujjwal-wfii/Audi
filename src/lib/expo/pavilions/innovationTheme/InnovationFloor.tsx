"use client";

import { Line } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type TileKind = "oak" | "runner" | "charcoal" | "midGrey";
type TileInstance = { position: [number, number, number] };

const TILE_KINDS: TileKind[] = ["oak", "runner", "charcoal", "midGrey"];

const zones = [
	{
		id: "3A",
		bounds: { x: [-5, -2], z: [-3, 0] },
		color: "#76686f",
	},
	{
		id: "1C",
		bounds: { x: [-5, -2], z: [0, 1] },
		color: "#666b78",
	},
	{
		id: "1B",
		bounds: { x: [-5, -1], z: [1, 3] },
		color: "#c29a68",
	},
	{
		id: "1A",
		bounds: { x: [-1, 1], z: [2, 3] },
		color: "#aeb4bb",
	},
	{
		id: "2A",
		bounds: { x: [-1, 1], z: [-2, 2] },
		color: "#aeb4bb",
	},
	{
		id: "2B",
		bounds: { x: [1, 5], z: [0, 3] },
		color: "#244640",
	},
	{
		id: "3B",
		bounds: { x: [-1, 1], z: [-3, -2] },
		color: "#163d35",
	},
	{
		id: "3C",
		bounds: { x: [1, 5], z: [-3, 0] },
		color: "#29443f",
	},
] as const;

function getRectPoints(
	[xMin, xMax]: readonly [number, number],
	[zMin, zMax]: readonly [number, number],
	y: number,
): [number, number, number][] {
	return [
		[xMin, y, zMin],
		[xMax, y, zMin],
		[xMax, y, zMax],
		[xMin, y, zMax],
		[xMin, y, zMin],
	];
}

function getTileKind(x: number, z: number): TileKind {
	if (x >= -5 && x < -1 && z >= 1 && z < 3) return "oak";
	if (x >= -1 && x < 1 && z >= -2 && z < 3) return "runner";
	if (
		(x >= 1 && x < 5 && z >= 0 && z < 3) ||
		(x >= -1 && x < 1 && z >= -3 && z < -2) ||
		(x >= 1 && x < 5 && z >= -3 && z < 0)
	) {
		return "charcoal";
	}
	return "midGrey";
}

function createTileTexture(kind: TileKind) {
	if (typeof document === "undefined") return null;

	const canvas = document.createElement("canvas");
	canvas.width = kind === "oak" ? 512 : 256;
	canvas.height = kind === "oak" ? 512 : 256;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Unable to create pavilion floor texture.");

	if (kind === "oak") {
		const plankColors = ["#c9a171", "#c39967", "#cfa878", "#be9361", "#d2ac7e"];
		context.fillStyle = plankColors[0];
		context.fillRect(0, 0, 512, 512);
		const plankWidth = 512 / 8;
		for (let plank = 0; plank < 8; plank += 1) {
			const x = plank * plankWidth;
			context.fillStyle = plankColors[plank % plankColors.length];
			context.fillRect(x, 0, plankWidth, 512);
			context.strokeStyle = "rgba(110, 74, 38, 0.12)";
			context.lineWidth = 1;
			for (let grain = 0; grain < 14; grain += 1) {
				const grainX = x + ((grain * 19 + plank * 7) % (plankWidth - 4)) + 2;
				context.beginPath();
				context.moveTo(grainX, 0);
				context.lineTo(grainX + Math.sin(plank + grain) * 2.5, 512);
				context.stroke();
			}
			context.strokeStyle = "rgba(92, 62, 32, 0.28)";
			context.strokeRect(x, 0, 1.5, 512);
		}
	} else {
		const colors: Record<Exclude<TileKind, "oak">, [string, string]> = {
			runner: ["#a5a8ad", "#b4b7bc"],
			charcoal: ["#3a3d42", "#474b52"],
			midGrey: ["#6f7276", "#7d8085"],
		};
		const [base, weave] = colors[kind];
		context.fillStyle = base;
		context.fillRect(0, 0, 256, 256);
		context.fillStyle = weave;
		for (let y = 0; y < 256; y += 4) {
			for (let x = y % 8 === 0 ? 0 : 2; x < 256; x += 4) {
				context.fillRect(x, y, 1.6, 1.6);
			}
		}
	}

	context.strokeStyle = "rgba(15, 23, 42, 0.24)";
	context.lineWidth = 3;
	context.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);

	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}

function TileModules({ deckHeight }: { deckHeight: number }) {
	const refs = useRef<Record<TileKind, THREE.InstancedMesh | null>>({
		oak: null,
		runner: null,
		charcoal: null,
		midGrey: null,
	});
	const tiles = useMemo(() => {
		const groups: Record<TileKind, TileInstance[]> = {
			oak: [],
			runner: [],
			charcoal: [],
			midGrey: [],
		};
		for (let x = -5; x < 5; x += 1) {
			for (let z = -3; z < 3; z += 1) {
				groups[getTileKind(x, z)].push({
					position: [x + 0.5, deckHeight - 0.015, z + 0.5],
				});
			}
		}
		return groups;
	}, [deckHeight]);
	const geometry = useMemo(() => new THREE.BoxGeometry(0.994, 0.03, 0.994), []);
	const materials = useMemo(() => {
		const materialMap = new Map<TileKind, THREE.MeshStandardMaterial>();
		for (const kind of TILE_KINDS) {
			materialMap.set(
				kind,
				new THREE.MeshStandardMaterial({
					map: createTileTexture(kind),
					roughness: kind === "oak" ? 0.52 : 0.86,
					metalness: kind === "oak" ? 0.04 : 0.02,
				}),
			);
		}
		return materialMap;
	}, []);

	useLayoutEffect(() => {
		const dummy = new THREE.Object3D();
		for (const kind of TILE_KINDS) {
			const mesh = refs.current[kind];
			if (!mesh) continue;
			tiles[kind].forEach((tile, index) => {
				dummy.position.set(...tile.position);
				dummy.updateMatrix();
				mesh.setMatrixAt(index, dummy.matrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
			mesh.computeBoundingSphere();
		}
	}, [tiles]);

	useEffect(
		() => () => {
			geometry.dispose();
			for (const material of materials.values()) {
				material.map?.dispose();
				material.dispose();
			}
		},
		[geometry, materials],
	);

	return (
		<>
			{TILE_KINDS.map((kind) => (
				<instancedMesh
					key={kind}
					ref={(mesh) => {
						refs.current[kind] = mesh;
					}}
					args={[geometry, materials.get(kind)!, tiles[kind].length]}
					castShadow
					receiveShadow
				/>
			))}
		</>
	);
}

function ContactShadow() {
	const texture = useMemo(() => {
		if (typeof document === "undefined") return null;
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 512;
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Unable to create pavilion contact shadow.");

		const gradient = context.createRadialGradient(256, 256, 80, 256, 256, 250);
		gradient.addColorStop(0, "rgba(15, 23, 42, 0.28)");
		gradient.addColorStop(0.58, "rgba(15, 23, 42, 0.14)");
		gradient.addColorStop(0.85, "rgba(15, 23, 42, 0.04)");
		gradient.addColorStop(1, "rgba(15, 23, 42, 0)");
		context.fillStyle = gradient;
		context.fillRect(0, 0, 512, 512);

		const shadow = new THREE.CanvasTexture(canvas);
		shadow.colorSpace = THREE.SRGBColorSpace;
		return shadow;
	}, []);
	useEffect(() => () => texture?.dispose(), [texture]);

	return (
		<mesh
			position={[0, 0.002, 0]}
			rotation={[-Math.PI / 2, 0, 0]}
			renderOrder={-1}
		>
			<planeGeometry args={[12.2, 8.2]} />
			<meshBasicMaterial
				color="#0f172a"
				map={texture}
				transparent
				opacity={0.28}
				depthWrite={false}
			/>
		</mesh>
	);
}

export default function InnovationFloor({
	width,
	depth,
	deckHeight,
}: {
	width: number;
	depth: number;
	deckHeight: number;
}) {
	const floorY = deckHeight + 0.003;
	const halfWidth = width / 2;
	const halfDepth = depth / 2;

	return (
		<group name="large-stall-floor">
			<ContactShadow />
			<mesh
				position={[0, 0.06, 0]}
				castShadow
				receiveShadow
			>
				<boxGeometry args={[9.92, 0.12, 5.92]} />
				<meshStandardMaterial
					color="#2a2c2f"
					roughness={0.65}
				/>
			</mesh>
			<TileModules deckHeight={deckHeight} />
			<Line
				points={getRectPoints(
					[-halfWidth, halfWidth],
					[-halfDepth, halfDepth],
					floorY + 0.001,
				)}
				color="#3d454d"
				lineWidth={1.5}
			/>
			{zones.map((zone) => {
				return (
					<group key={zone.id}>
						<Line
							points={getRectPoints(
								zone.bounds.x,
								zone.bounds.z,
								floorY + 0.002,
							)}
							color={zone.color}
							lineWidth={1}
						/>
					</group>
				);
			})}
		</group>
	);
}
