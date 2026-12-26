import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TECH_BRAND } from "./branding";

import type { TechLayout } from "./types";
import { ADDITIVE, TechMaterials } from "./materials";
import {
	AnimatedScreen,
	createFadeTexture,
	createHaloTexture,
	createLogoTexture,
	useCanvasAsset,
} from "./textures";
import { TECH_MODEL_ASSETS } from "./modelAssests";

type V3 = [number, number, number];

type BoxSpec = { size: V3; position: V3 };

function createShelfBoxes() {
	const white: BoxSpec[] = [
		{ size: [1.3, 2.4, 0.05], position: [0, 1.2, -0.15] },
		{ size: [0.06, 2.4, 0.35], position: [-0.62, 1.2, 0] },
		{ size: [0.06, 2.4, 0.35], position: [0.62, 1.2, 0] },
		{ size: [1.3, 0.45, 0.35], position: [0, 0.225, 0] },
	];
	const warm: BoxSpec[] = [];
	const productDark: BoxSpec[] = [];
	const productLight: BoxSpec[] = [];

	[0.95, 1.45, 1.95, 2.38].forEach((sy, shelfIndex) => {
		white.push({
			size: [1.24, 0.04, 0.34],
			position: [0, sy, 0],
		});
		warm.push({
			size: [1.18, 0.015, 0.02],
			position: [0, sy - 0.025, 0.12],
		});
		if (shelfIndex >= 3) return;

		[-0.36, 0, 0.36].forEach((x, index) => {
			const height = 0.2 + (index % 2) * 0.05;
			const product = {
				size: [0.14, height, 0.12] as V3,
				position: [x, sy + 0.02 + height / 2, 0.02] as V3,
			};
			(index === 1 ? productDark : productLight).push(product);
		});
	});

	return { white, warm, productDark, productLight };
}

const SHELF_BOXES = createShelfBoxes();

function BoxInstances({
	boxes,
	material,
}: {
	boxes: BoxSpec[];
	material: THREE.Material;
}) {
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;
		const transform = new THREE.Object3D();
		boxes.forEach((box, index) => {
			transform.position.set(...box.position);
			transform.scale.set(...box.size);
			transform.updateMatrix();
			mesh.setMatrixAt(index, transform.matrix);
		});
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, [boxes]);

	useEffect(() => () => geometry.dispose(), [geometry]);

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, material, boxes.length]}
		/>
	);
}

/* ------------------------------ LED screen ------------------------------ */
function LedScreen({
	layout,
	mats,
}: {
	layout: TechLayout;
	mats: TechMaterials;
}) {
	const face = layout.backZ + layout.wallThickness; // front face of the back wall
	const screen = useCanvasAsset(
		() => new AnimatedScreen(TECH_BRAND.screenTitle),
		[],
	);
	const markTex = useCanvasAsset(
		() => createLogoTexture(TECH_BRAND.name, true),
		[],
	);

	return (
		<group>
			<mesh
				position={[0, layout.screenY, face + 0.02]}
				material={mats.screenFrame}
			>
				<boxGeometry args={[3.12, 1.82, 0.06]} />
			</mesh>
			<mesh position={[0, layout.screenY, face + 0.055]}>
				<planeGeometry args={[3.0, 1.7]} />
				<meshBasicMaterial map={screen.texture} toneMapped={false} />
			</mesh>
			<mesh position={[0, layout.markY, face + 0.06]}>
				<planeGeometry args={[1.0, 0.5]} />
				<meshBasicMaterial
					map={markTex}
					transparent
					toneMapped={false}
				/>
			</mesh>
		</group>
	);
}

/* ---------------------- painted wall glow (no lights) ---------------------- */
function WallGlow({ layout }: { layout: TechLayout }) {
	const { width, height, backZ, wallThickness: t, screenY } = layout;
	const haloTex = useCanvasAsset(() => createHaloTexture("127,227,255"), []);
	const washTex = useCanvasAsset(
		() => createFadeTexture("255,228,181", 0.6),
		[],
	);
	const z = backZ + t + 0.006;

	return (
		<group>
			<mesh position={[0, screenY, z]}>
				<planeGeometry args={[Math.min(7, width * 0.7), 4]} />
				<meshBasicMaterial map={haloTex} opacity={0.45} {...ADDITIVE} />
			</mesh>
			<mesh position={[0, height - 0.8, z]}>
				<planeGeometry args={[width - 0.3, 1.6]} />
				<meshBasicMaterial map={washTex} opacity={0.55} {...ADDITIVE} />
			</mesh>
		</group>
	);
}

/* -------------------------------- shelves -------------------------------- */
function Shelf({ mats }: { mats: TechMaterials }) {
	return (
		<group>
			<BoxInstances boxes={SHELF_BOXES.white} material={mats.white} />
			<BoxInstances boxes={SHELF_BOXES.warm} material={mats.warm} />
			<BoxInstances
				boxes={SHELF_BOXES.productDark}
				material={mats.productDark}
			/>
			<BoxInstances
				boxes={SHELF_BOXES.productLight}
				material={mats.productLight}
			/>
		</group>
	);
}

/* --------------------------------- export --------------------------------- */
export default function TechShowcase({
	layout,
	mats,
}: {
	layout: TechLayout;
	mats: TechMaterials;
}) {
	return (
		<group>
			<WallGlow layout={layout} />
			<LedScreen layout={layout} mats={mats} />

			{[-2.6, 2.6].map((x) => (
				<group
					key={x}
					position={[x * layout.sx, 0, layout.backZ + 0.3]}
				>
					<Shelf mats={mats} />
				</group>
			))}
		</group>
	);
}
