# Grano — pedidos desde el celular, cola en barra

**Correr:** Node ≥ 20 → `npm install && npm run dev` (levanta la API mock en :3001 con 600 ms de latencia y la app en :5173).
Cliente: `/` (pensado para 375 px) · Barra: `/cocina` (pensada para tablet/laptop). `db.json` es el original sin cambios (json-server lo modifica al crear/avanzar pedidos; `git checkout db.json` lo restaura).

**Idea:** la sugerida (Grano), implementada desde mi diseño en Figma. Pantallas clave: menú + pedido (cliente) y cola de pedidos + disponibilidad (barra).
https://www.figma.com/design/DSts2zUZkJLhyyhLPwB5Pl/Grano?node-id=0-1&t=XaEHOCgwKohWt7g0-1

**Decisiones:** "Pedir lo de siempre" repite el último pedido en 2 toques (tocar + confirmar). Si un producto se agota mientras armas el pedido, el menú (se refresca cada 5 s) lo marca, el total lo excluye y el botón pide quitarlo.

En barra, el más antiguo por empezar se marca "Sigue este", el tiempo de espera cambia a naranja (≥5 min) y rojo (≥10 min), y los cambios de estado se deshacen desde un aviso, sin modal.

**Supuestos:** sin login, los pedidos del cliente se recuerdan por id en localStorage; la API corre en :3001 porque :5173 es el puerto de Vite; sin fotos en el JSON uso un ícono por categoría; fuentes Dosis y Open Sans (estimadas del diseño).

**Responsive:** el cliente pasa de hoja inferior y 3 columnas (375 px) a diálogo central y grilla amplia (1280 px); la barra pasa de 1 columna a cola + panel lateral de disponibilidad.

**Tiempo:** 3 horas y media.

**Con más tiempo:**  sonido/alerta de pedido nuevo en barra, pruebas automatizadas, animación de entrada de tarjetas y un diseño de tablet dedicado.
