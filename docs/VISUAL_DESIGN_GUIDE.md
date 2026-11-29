# Visual Design Guide — AXON: THE LAST ITERATION

## 1. Creative Direction (`v1.0.0-rc.2`)
**Rendered Mode** adopts a bright, grounded **Realistic Futuristic Industrial Science Fiction** palette inspired by clean architectural research laboratories, reinforced concrete fabrication foundries, and precision titanium physics complexes. High-contrast cyan/wireframe aesthetics are reserved exclusively for **Diagnostic Mode (`[Q]`)**, giving Dual Reality switching dramatic visual contrast.

## 2. Architectural Identity by Sector
| Sector | Rendered Mode Lighting & Fog | Material Families | Grounded Architectural Landmark |
|---|---|---|---|
| Awakening / Containment Wing NK-07 | Crisp clinical daylight (`#ECF3FA` / `#5D6E7E`, fog `0.008`) | Bright white ceramic cladding (`wallCeramicWhite`), clinical pale-slate flooring (`floorClinical`), brushed aluminium trim, clear observation glass | `arch-bay-awakening-skylight` + `station-awakening-exit` |
| Research Sector (SENTINEL) | Bright neutral scientific lab (`#F0F5FA` / `#627280`, fog `0.008`) | Off-white laboratory composite (`wallComposite`), matte light-slate rubber tile floor (`floorComposite`), brushed aluminium treads | Recessed daylight ceiling trusses + `station-research-hub` |
| Structural Foundry (MASON) | Warm industrial tungsten (`#F5E2CC` / `#61584F`, fog `0.009`) | Poured architectural concrete (`wallIndustrialConcrete`, `floorConcrete`), heavy cast steel beams, matte safety-amber hazard stripes | `arch-bay-foundry-gantry` + `station-structural-hub` |
| Dimensional Research Wing (PARADOX) | Neutral cool titanium lab with restrained violet focus (`#DCE4F4` / `#575F74`, fog `0.009`) | Brushed titanium-slate panels (`wallTitaniumSlate`), matte slate physics flooring (`floorSlate`), glass dividers | `arch-bay-dimensional-truss` + `station-dimensional-hub` |
| Central Core Chamber (AXON) | Monumental bright ceramic & steel (`#E8F1FA` / `#5F6D7D`, fog `0.007`) | Bright architectural ivory-white ceramic (`wallCeramicWhite`), cool-grey core flooring (`floorCoreSlate`), brushed aluminium & titanium spire | `arch-bay-central-core-canopy` + `station-central-vestibule` |

## 3. Dual Reality Visual Hierarchy & Neon Restraint
- **Rendered Mode**: Calibrated ACES Filmic exposure (`1.24`, `1.18` on `LOW`), high hemisphere bounce (`1.25`) + neutral directional key (`1.95`), low fog (`0.007–0.009`), matte painted floor guides, daylight ceiling light fixtures, and restrained indicator emissives (`0.55–0.72`). Floating rotating neon rings, wall-wide glowing neon belts, and constant emissive pulsing have been removed.
- **Diagnostic Mode (`[Q]`)**: Instant transformation to dark analytical slate (`#040912`), lower bounce lighting (`0.42` / `0.48`), crisp cyan edge outlines (`#45E6FF`), tactical encounter/wing zone perimeter overlays, amber interactable Geometry Anchors (`#FFB830`), and violet dimensional weak points (`#A78BFA`).
