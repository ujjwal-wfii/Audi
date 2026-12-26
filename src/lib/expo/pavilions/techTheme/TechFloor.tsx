import { useMemo } from "react";

import { createWoodFloorGeometry } from "./architecture";

import type { TechLayout } from "./types";
import type { TechMaterials } from "./materials";

export default function TechFloor({
	layout,
	mats,
}: {
	layout: TechLayout;
	mats: TechMaterials;
}) {
	const { width, depth, halfW, halfD, platformHeight: ph } = layout;
	const woodGeo = useMemo(() => createWoodFloorGeometry(layout), [layout]);

	// platform top is y = 0 (TechStall lifts the whole group by platformHeight)
	return (
		<group>
			<mesh position={[0, -ph / 2, 0]} material={mats.greyFloor}>
				<boxGeometry args={[width, ph, depth]} />
			</mesh>

			<mesh
				geometry={woodGeo}
				material={mats.wood}
				position={[0, 0.01, 0]}
			/>

			{/* LED edge strips */}
			<mesh position={[0, -0.02, halfD + 0.01]} material={mats.cyan}>
				<boxGeometry args={[width + 0.04, 0.035, 0.035]} />
			</mesh>
			<mesh position={[-halfW - 0.01, -0.02, 0]} material={mats.cyan}>
				<boxGeometry args={[0.035, 0.035, depth + 0.02]} />
			</mesh>
			<mesh position={[halfW + 0.01, -0.02, 0]} material={mats.cyan}>
				<boxGeometry args={[0.035, 0.035, depth + 0.02]} />
			</mesh>
		</group>
	);
}
