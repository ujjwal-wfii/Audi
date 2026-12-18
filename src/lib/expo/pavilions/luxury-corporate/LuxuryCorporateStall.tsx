"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { StallVisualProps } from "@/lib/expo/layout/stallTypes";
import { useStallMediaStore } from "@/lib/expo/stall-editor/stallMediaStore";
import { createLuxuryCorporatePavilion, inspectPavilion } from "./LuxuryCorporatePavilion";
import { luxuryCorporateConfig } from "./luxuryCorporateConfig";
import type { LuxuryCorporateConfig } from "./types";
import { SCREEN_CENTER_Y, SCREEN_SIZE, SCREEN_WALL_INSET } from "./architecture";
import StallImagePlane from "@/components/expo/stalls/StallImagePlane";
import StallVideoPlane from "@/components/expo/stalls/StallVideoPlane";

const EMPTY_MODELS: ReadonlyMap<string, THREE.Object3D> = new Map();
type PavilionProps = StallVisualProps & { config?: LuxuryCorporateConfig };

class ModelFallbackBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
	state = { failed: false };
	static getDerivedStateFromError() { return { failed: true }; }
	render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function PavilionVisual({ stall, rotationY, config = luxuryCorporateConfig, models = EMPTY_MODELS }: PavilionProps & { models?: ReadonlyMap<string, THREE.Object3D> }) {
	const mount = useRef<THREE.Group>(null);
	const media = useStallMediaStore((state) => state.mediaByStall[stall.id]);
	const screen = media?.back_screen ?? (config.screen.videoPath
		? { type: "video" as const, url: config.screen.videoPath }
		: config.screen.imagePath ? { type: "image" as const, url: config.screen.imagePath } : undefined);

	useEffect(() => {
		const parent = mount.current;
		if (!parent) return;
		const pavilion = createLuxuryCorporatePavilion(config, { models, stallId: stall.id });
		parent.add(pavilion.group);
		// Recompute after attachment so the report includes StallBlock's world placement.
		pavilion.group.userData.pavilionReport = inspectPavilion(pavilion.group, config);
		return pavilion.dispose;
	}, [config, models, stall.id]);

	return (
		// Existing templates open +Z; the native pavilion opens -Z. Adapt that basis once.
		<group rotation={[0, rotationY - Math.PI, 0]} userData={{ stallId: stall.id, stall }}>
			<group ref={mount} dispose={null} />
			<group rotation={[0, Math.PI, 0]}>
				{screen?.type === "video" && <StallVideoPlane url={screen.url} position={[0, SCREEN_CENTER_Y, -(config.dimensions.depth / 2 - SCREEN_WALL_INSET) + 0.002]} size={SCREEN_SIZE} />}
				{screen?.type === "image" && <StallImagePlane url={screen.url} position={[0, SCREEN_CENTER_Y, -(config.dimensions.depth / 2 - SCREEN_WALL_INSET) + 0.002]} size={SCREEN_SIZE} />}
			</group>
		</group>
	);
}

function PavilionWithModels({ paths, ...props }: PavilionProps & { paths: string[] }) {
	// Same loader/cache and Draco decoder as ExpoModel. Repeated paths load only once.
	const assets = useGLTF(paths, "/draco/");
	const models = useMemo(() => new Map(paths.map((path, index) => [path, assets[index].scene])), [assets, paths]);
	return <PavilionVisual {...props} models={models} />;
}

export default function LuxuryCorporateStall(props: PavilionProps) {
	const config = props.config ?? luxuryCorporateConfig;
	const paths = useMemo(() => [...new Set(config.furniture.filter((item) => item.visible && item.modelPath).map((item) => item.modelPath!))], [config]);
	if (!paths.length) return <PavilionVisual {...props} />;
	const fallback = <PavilionVisual {...props} />;
	return (
		<ModelFallbackBoundary key={paths.join("|")} fallback={fallback}>
			<Suspense fallback={fallback}><PavilionWithModels {...props} paths={paths} /></Suspense>
		</ModelFallbackBoundary>
	);
}
