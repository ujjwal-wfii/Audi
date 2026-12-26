import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { resolveTechLayout } from "./techConfig";

import TechArchitecture from "./TechArchitecture";

import TechCanopy from "./TechCanopy";
import TechReception from "./TechReception";
import TechShowcase from "./TechShowcase";
import TechLounge from "./TechLounge";
import type { TechStallProps } from "./types";
import { useTechMaterials } from "./materials";
import TechFloor from "./TechFloor";

export default function TechStall({
	stall,
	rotationY,
	size,
	cutaway = false,
	shadows = true,
}: TechStallProps) {
	const [width, height, depth] = size;
	const layout = useMemo(
		() => resolveTechLayout([width, height, depth]),
		[width, height, depth],
	);
	const mats = useTechMaterials();
	const root = useRef<THREE.Group>(null);

	// shadows on solid (non-transparent, lit) meshes only
	useEffect(() => {
		root.current?.traverse((o) => {
			const mesh = o as THREE.Mesh;
			if (!mesh.isMesh) return;
			const m = mesh.material as THREE.MeshStandardMaterial;
			if (m.isMeshStandardMaterial && !m.transparent) {
				mesh.castShadow = shadows;
				mesh.receiveShadow = shadows;
			}
		});
	}, [shadows, layout]);

	return (
		<group rotation={[0, rotationY, 0]}>
			{/* lift by the platform thickness so the hall floor stays at y = 0 */}
			<group ref={root} position={[0, layout.platformHeight, 0]}>
				<TechFloor layout={layout} mats={mats} />
				<TechArchitecture
					layout={layout}
					mats={mats}
					stallId={stall.id}
					cutaway={cutaway}
				/>
				<TechCanopy layout={layout} mats={mats} />
				<TechShowcase layout={layout} mats={mats} />
				<TechReception layout={layout} mats={mats} />
				<TechLounge layout={layout} />
			</group>
		</group>
	);
}
