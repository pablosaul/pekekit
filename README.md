# Pekekit · Los snacks de mi peque 🍱

Snacks saludables para el cole de tus pekes.

El papá o la mamá elige **edad (4 a 14 años)**, **dulce o salado**, **cuánto tiempo tiene**, **dónde lo va a preparar** y **qué ingredientes tiene en casa**, y la herramienta le da **3 alternativas saludables** con porción según la edad, pasos, cortes seguros para los más chicos, cómo conservarlo en la lonchera y valor nutricional aproximado.

- 115 recetas creativas con nombre propio, idea de presentación y alternativas por ingrediente (más de 1 000 versiones según lo que haya en casa)
- Filtro de las 20 alergias más comunes + campo "otros"
- Favoritas, lista de compras y envío por WhatsApp (se guardan en el navegador)
- Un solo archivo `index.html`, sin servidor ni base de datos

## Verlo en línea
Activa GitHub Pages en **Settings → Pages → Branch: `main` / root**. Quedará en `https://pablosaul.github.io/pekekit/`.

## Editar recetas
Las recetas están en `src/recetas_dulces.js` y `src/recetas_saladas.js` (ingredientes en `src/data.js`). Después de editar, regenera el archivo final:

```
python3 build.py
```

Las recetas y valores nutricionales son referenciales y no reemplazan la indicación de un pediatra o nutricionista.
