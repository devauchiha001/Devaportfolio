# Digital Deva: private art-to-runtime handoff
**Not delivered:** model, rig, clips or character lip sync. Blender 4.3.2 is usable and Rigify/glTF export are available. The approved images are concept/photo references, not editable geometry. The 3.1 tracked source contains neither Digital Deva geometry nor an existing rig; no generic stand-in is being shipped. Keep the original photo private and out of the repo and textures.

## Asset specification
Create a recognisable animated-film likeness preserving the approved skin tone, hairstyle, proportions, expressive face, black hoodie with violet accents, black cargo trousers and white sneakers. Sculpt from the references, retopologise elbow/knee/shoulder/eye/mouth deformation loops, seam and unwrap UVs, and use glTF-compatible PBR materials. Inspect the face at neutral and smiling, side profiles, hands, finger controls, eyelids and layered clothing under motion. Use a single deform armature with authored controls, bake constraints onto deformation bones, and export along glTF +Y, with feet on ground, in metres.

Prefer a self-contained GLB, named actions/NLA clips, embedded textures, in-place locomotion, stable bind poses and no embedded photo. Start with 1K maps and consider a 2K head atlas only if measured visual quality requires it. Measure size/render cost before enabling Meshopt or KTX2; add decoders only when assets actually use them. Keep the editable `.blend` and texture sources as private handoff artifacts.

The runtime uses `idle`, `walkForward`, `walkBackward` and section gestures. The full gate also expects `blink`, `turnLeft`, `turnRight`, `waveHello`, `waveGoodbye`, `explain`, `pointLeft`, `pointRight`, `present`, `thinking`, `smile`, `talking`, `lookCamera`, `lookProject`, `relaxed`, `transition` and `weightShift`. Keep independently targetable eyes, jaw, eyelids and mouth morphs. For deterministic lips, provide approved audio with timed viseme cues; browser speech boundary events are not a guaranteed phoneme stream.

## Integration and acceptance
1. Send the GLB plus editable source and clip sheet for review. Run `node scripts/validate-digital-deva.mjs path/to/model.glb`.
2. Visually compare the character to approved references and review clip loops/transitions, fingers, gaze, mouth movements, footwear/ground contact, cloth intersections and foot sliding. The structural validator cannot confirm likeness or visual quality.
3. After quality review, place the approved asset at `public/characters/digital-deva.glb` and pass the base-aware asset URL into the Astro DigitalTwin component. Verify the imported skin and animations with the actual Three.js loader. Retest slow loads, context loss, fast scroll reversal, reduced motion and navigation.
4. Record the character-driven preview only after all those gates pass. Do not mark I2–I4, lip sync or full visual acceptance as complete before then.
