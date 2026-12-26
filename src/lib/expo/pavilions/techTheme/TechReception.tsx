import { Suspense } from "react";
import ReceptionistModel from "@/components/expo/stalls/ReceptionistModel";
import { TECH_BRAND } from "./branding";
import { TechMaterials } from "./materials";
import { createDeskFrontTexture, useCanvasAsset } from "./textures";
import type { TechLayout } from "./types";

export default function TechReception({
	layout,
	mats,
}: {
	layout: TechLayout;
	mats: TechMaterials;
}) {
	const frontTex = useCanvasAsset(
		() =>
			createDeskFrontTexture(
				TECH_BRAND.desk.title,
				TECH_BRAND.desk.subtitle,
			),
		[],
	);

	return (
		<group position={[-3.5 * layout.sx, 0, layout.frontZ - 0.65]}>
			<mesh position={[0, 0.51, 0]} material={mats.white}>
				<boxGeometry args={[2.35, 1.02, 0.72]} />
			</mesh>
			<mesh position={[0, 1.05, 0]} material={mats.deskTop}>
				<boxGeometry args={[2.44, 0.06, 0.8]} />
			</mesh>
			<mesh position={[0, 0.51, 0.365]}>
				<planeGeometry args={[2.34, 1.0]} />
				<meshBasicMaterial map={frontTex} toneMapped={false} />
			</mesh>
			<mesh
				position={[0.75, 1.18, 0.05]}
				rotation={[-0.35, 0, 0]}
				material={mats.tablet}
			>
				<boxGeometry args={[0.28, 0.19, 0.02]} />
			</mesh>
			<Suspense fallback={null}>
				<ReceptionistModel
					modelUrl="/models/exhibition/receptionist-tech-lowpoly.glb"
					position={[0, 0.8075, -0.78]}
					scale={0.85}
				/>
			</Suspense>
		</group>
	);
}
