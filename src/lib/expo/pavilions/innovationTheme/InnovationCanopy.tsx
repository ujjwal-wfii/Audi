"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const CANOPY_WIDTH = 6.4;
const CANOPY_DEPTH = 3.6;
const FASCIA_BOTTOM = 3.64;
const FASCIA_HEIGHT = 0.52;
const TRUSS_BOTTOM = 4.16;
const TRUSS_HEIGHT = 0.34;
const TRUSS_CENTER_Y = TRUSS_BOTTOM + TRUSS_HEIGHT / 2;
const FASCIA_THICKNESS = 0.28;

function createFasciaTexture(width: number, height: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("Unable to create the pavilion fascia canvas context.");
	}

	context.fillStyle = "#f4f4f1";
	context.fillRect(0, 0, width, height);
	context.strokeStyle = "#b9b9b4";
	context.lineWidth = Math.max(1, height * 0.012);
	context.beginPath();
	context.moveTo(0, context.lineWidth / 2);
	context.lineTo(width, context.lineWidth / 2);
	context.moveTo(0, height - context.lineWidth / 2);
	context.lineTo(width, height - context.lineWidth / 2);
	context.stroke();

	context.strokeStyle = "#c8a45a";
	context.lineWidth = Math.max(2, height * 0.012);
	const wing = width * 0.28;
	for (const mirror of [false, true]) {
		context.save();
		if (mirror) {
			context.translate(width, 0);
			context.scale(-1, 1);
		}
		for (let curve = 0; curve < 4; curve += 1) {
			const startY = height * (0.18 + curve * 0.16);
			context.beginPath();
			context.moveTo(width * 0.025, startY);
			context.bezierCurveTo(
				wing * 0.35,
				startY - height * 0.1,
				wing * 0.68,
				startY + height * 0.1,
				wing,
				startY,
			);
			context.stroke();
		}
		context.restore();
	}

	context.fillStyle = "#2a2c2f";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.font = `700 ${Math.round(height * 0.3)}px Arial, sans-serif`;
	if ("letterSpacing" in context) {
		context.letterSpacing = `${Math.max(1, height * 0.045)}px`;
	}
	context.fillText("INNOVATION PAVILION", width / 2, height * 0.51);

	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 8;
	texture.needsUpdate = true;
	return texture;
}

type Strut = {
	start: THREE.Vector3;
	end: THREE.Vector3;
	radius: number;
};

function createTrussStruts(): Strut[] {
	const struts: Strut[] = [];
	const centerY = TRUSS_CENTER_Y;
	const halfHeight = TRUSS_HEIGHT / 2;
	const halfArmWidth = 0.16;

	const add = (
		start: THREE.Vector3,
		end: THREE.Vector3,
		radius = 0.012,
	) => {
		struts.push({ start, end, radius });
	};

	const addArm = (
		axis: "x" | "z",
		center: number,
		length: number,
		bays: number,
	) => {
		const alongX = axis === "x";
		const point = (along: number, across: number, y: number) =>
			alongX
				? new THREE.Vector3(along, y, center + across)
				: new THREE.Vector3(center + across, y, along);
		const start = -length / 2;
		const end = length / 2;

		for (const across of [-halfArmWidth, halfArmWidth]) {
			for (const y of [centerY - halfHeight, centerY + halfHeight]) {
				add(point(start, across, y), point(end, across, y), 0.022);
			}
		}

		for (let bay = 0; bay <= bays; bay += 1) {
			const along = start + (length * bay) / bays;
			for (const across of [-halfArmWidth, halfArmWidth]) {
				add(
					point(along, across, centerY - halfHeight),
					point(along, across, centerY + halfHeight),
				);
			}
			for (const y of [centerY - halfHeight, centerY + halfHeight]) {
				add(
					point(along, -halfArmWidth, y),
					point(along, halfArmWidth, y),
				);
			}
		}

		for (let bay = 0; bay < bays; bay += 1) {
			const first = start + (length * bay) / bays;
			const second = start + (length * (bay + 1)) / bays;
			const diagonalStart = bay % 2 === 0 ? first : second;
			const diagonalEnd = bay % 2 === 0 ? second : first;
			for (const across of [-halfArmWidth, halfArmWidth]) {
				add(
					point(diagonalStart, across, centerY - halfHeight),
					point(diagonalEnd, across, centerY + halfHeight),
				);
			}
		}
	};

	addArm("x", -1.64, CANOPY_WIDTH, 16);
	addArm("x", 1.64, CANOPY_WIDTH, 16);
	addArm("z", -3.04, CANOPY_DEPTH, 9);
	addArm("z", 3.04, CANOPY_DEPTH, 9);

	for (const x of [-3.04, 3.04]) {
		for (const z of [-1.64, 1.64]) {
			add(
				new THREE.Vector3(x, TRUSS_BOTTOM, z),
				new THREE.Vector3(x, TRUSS_BOTTOM + TRUSS_HEIGHT, z),
				0.022,
			);
		}
	}

	return struts;
}

function InstancedTruss() {
	const struts = useMemo(() => createTrussStruts(), []);
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(
		() => new THREE.CylinderGeometry(1, 1, 1, 10),
		[],
	);
	const material = useMemo(
		() =>
			new THREE.MeshStandardMaterial({
				color: 0xd4dae2,
				metalness: 0.85,
				roughness: 0.28,
			}),
		[],
	);

	useEffect(
		() => () => {
			geometry.dispose();
			material.dispose();
		},
		[geometry, material],
	);

	useEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;

		const direction = new THREE.Vector3();
		const midpoint = new THREE.Vector3();
		const orientation = new THREE.Quaternion();
		const matrix = new THREE.Matrix4();
		const scale = new THREE.Vector3();
		const up = new THREE.Vector3(0, 1, 0);

		struts.forEach((strut, index) => {
			direction.subVectors(strut.end, strut.start);
			const length = direction.length();
			midpoint.addVectors(strut.start, strut.end).multiplyScalar(0.5);
			orientation.setFromUnitVectors(up, direction.normalize());
			scale.set(strut.radius, length, strut.radius);
			matrix.compose(midpoint, orientation, scale);
			mesh.setMatrixAt(index, matrix);
		});
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, [struts]);

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, material, struts.length]}
			castShadow
			receiveShadow
		/>
	);
}

function FasciaBeam({
	position,
	size,
	texture,
	textureFace,
}: {
	position: [number, number, number];
	size: [number, number, number];
	texture: THREE.CanvasTexture | null;
	textureFace: 0 | 1 | 4 | 5;
}) {
	const materials = useMemo(() => {
		const plain = new THREE.MeshStandardMaterial({
			color: "#f4f4f1",
			roughness: 0.42,
			metalness: 0.04,
		});
		const branded = new THREE.MeshStandardMaterial({
			color: "#ffffff",
			map: texture,
			roughness: 0.42,
			metalness: 0.04,
		});
		return Array.from({ length: 6 }, (_, index) =>
			index === textureFace ? branded : plain,
		);
	}, [texture, textureFace]);

	useEffect(
		() => () => {
			new Set(materials).forEach((material) => material.dispose());
		},
		[materials],
	);

	return (
		<mesh position={position} material={materials}>
			<boxGeometry args={size} />
		</mesh>
	);
}

export default function InnovationCanopy() {
	const [longFascia, shortFascia] = useMemo(() => {
		if (typeof document === "undefined") {
			return [null, null] as const;
		}
		return [
			createFasciaTexture(2048, 256),
			createFasciaTexture(1280, 256),
		] as const;
	}, []);
	useEffect(
		() => () => {
			longFascia?.dispose();
			shortFascia?.dispose();
		},
		[longFascia, shortFascia],
	);

	return (
		<group name="canopyGroup">
			<FasciaBeam
				position={[0, FASCIA_BOTTOM + FASCIA_HEIGHT / 2, 1.66]}
				size={[CANOPY_WIDTH, FASCIA_HEIGHT, FASCIA_THICKNESS]}
				texture={longFascia}
				textureFace={4}
			/>
			<FasciaBeam
				position={[0, FASCIA_BOTTOM + FASCIA_HEIGHT / 2, -1.66]}
				size={[CANOPY_WIDTH, FASCIA_HEIGHT, FASCIA_THICKNESS]}
				texture={longFascia}
				textureFace={5}
			/>
			<FasciaBeam
				position={[3.06, FASCIA_BOTTOM + FASCIA_HEIGHT / 2, 0]}
				size={[
					FASCIA_THICKNESS,
					FASCIA_HEIGHT,
					CANOPY_DEPTH - FASCIA_THICKNESS * 2,
				]}
				texture={shortFascia}
				textureFace={0}
			/>
			<FasciaBeam
				position={[-3.06, FASCIA_BOTTOM + FASCIA_HEIGHT / 2, 0]}
				size={[
					FASCIA_THICKNESS,
					FASCIA_HEIGHT,
					CANOPY_DEPTH - FASCIA_THICKNESS * 2,
				]}
				texture={shortFascia}
				textureFace={1}
			/>

			<InstancedTruss />

			{[-1, 1].flatMap((xSide) =>
				[-1, 1].map((zSide) => {
					const x = xSide * 3.118;
					const z = zSide * 1.718;
					return (
						<group
							key={`rigging-${xSide}-${zSide}`}
							name="canopy-rigging"
						>
							<mesh position={[x, 4.47, z]}>
								<boxGeometry args={[0.08, 0.06, 0.08]} />
								<meshStandardMaterial
									color="#d4dae2"
									metalness={0.85}
									roughness={0.28}
								/>
							</mesh>
							<mesh
								position={[x, 6.05, z]}
								castShadow={false}
								receiveShadow={false}
							>
								<cylinderGeometry args={[0.008, 0.008, 3.1, 8]} />
								<meshStandardMaterial
									color="#cbd5e1"
									metalness={0.85}
									roughness={0.28}
								/>
							</mesh>
						</group>
					);
				}),
			)}
		</group>
	);
}
