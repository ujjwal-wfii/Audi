# Project: Innovation Pavilion, a 3D virtual exhibition stall

Scope: build the STALL ONLY. No exhibition hall, hall ceiling, neighbouring booths or crowd. Use a plain neutral background and a soft contact shadow under the stall platform.
Stack: Vite + React 18+ three + @react-three/fiber + @react-three/drei (+ zustand for state).
Units: 1 unit = 1 metre. Origin stall centre. +x east, +z north (entrance side), +y up.
Dimensions ("large"): [10, 4.5, 6] — Footprint 10 x 6 m, truss canopy height 4.5 m, portal frames about 3.4 m.
Reference images are in /reference (ref-1-north... ref-5-exploded). Match the look, materials and layout of the STALL in them. Ignore the hall around it. Do NOT copy garbled text from them — use clean labels.
Palette: white #f4f4f1, oak #c9a171, charcoal #2a2c2f, concrete #8d8f92, carpet grey #6f7276, plant green #3f7a3a, LED warm white #ffd9a0, gold line #c8a45a.
Rules:

- One file per component in src/stall/. Constants in src/config.js (never hard-code positions inside components).
- Build from primitives and reusable components (Slats, LedStrip, Pedestal, Chair, Sofa).
- Use instancing for repeated items. No external model files unless asked.
- Keep draw calls low and shadows limited to a few key lights. Target 60 fps on a laptop, 30 fps on a mid-range phone.
- Every interactive element must be keyboard reachable and have an accessible name.
- After each phase: run the app, fix console errors, and summarise what changed.
- Do not change files from earlier phases unless the phase asks for it.
