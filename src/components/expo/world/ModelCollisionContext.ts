"use client";

import { createContext } from "react";
import type { ModelCollisionRegistry } from "@/lib/expo/collision/modelCollisions";

export const ModelCollisionContext = createContext<ModelCollisionRegistry | null>(null);
