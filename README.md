# Portfolio 3D · Julio Salvino

Rodar: `npm install` e depois `npm run dev`. Publicar no GitHub Pages: `npm run deploy` (gera `dist/` e envia para o branch `gh-pages`).

- Textos: `src/content.js`
- Foto: coloque em `public/img/foto.jpg`
- Ferrari: exporte o glTF do Sketchfab, rode `npx gltf-transform optimize entrada.glb public/models/f1.glb --texture-compress webp --texture-size 1024 --compress meshopt`. O site libera o carro sozinho quando o arquivo existe.

Modelos 3D (CC BY, Sketchfab): Kawasaki Ninja H2 [free] por Anshuman Dutta · Akira Bike por Ryanwill679/TrashCG · Dragon Ball Z SHENLONG por placebo_vscure · Scuderia Ferrari F1 SF23 2023 por Redgrund.
