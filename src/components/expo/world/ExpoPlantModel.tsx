"use client";

import ExpoModel from "./ExpoModel";

const MODEL_URL = "/models/exhibition/expoplant.glb";

export default function ExpoPlantModel({
	position,
	height = 4.2,
}: {
	position: [number, number, number];
	height?: number;
}) {
	return <ExpoModel url={MODEL_URL} position={position} height={height} />;
}
