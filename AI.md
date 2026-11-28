# Uso de IA

**Herramienta:** Claude (Claude Code / chat con agente), para generar el scaffolding, los componentes y verificar en navegador con capturas.

**Prompts clave**
1. *"Convierte el diseño [capturas de Figma + db.json] a un proyecto Vite funcional con interacción básica… extrae colores, fuentes y espaciados a variables CSS… casos límite: nombres largos, notas con paréntesis, estados vacíos, de carga y de error."*
2. *"Asegúrate de que cumpla con estos requerimientos que te he planteado"* → de aquí salieron: migración a TypeScript, un solo comando, `--delay 600`, marcar agotado, deshacer sin modal, "pedir lo de siempre" y agotado en vivo.

**Qué medí / verifiqué:** los colores de los tokens se muestrearon de mis capturas con un script; probé los flujos en Chrome (375 px y 1280 px) y con la API apagada.

**Qué corregí o reescribí a mano:** Correccion de dimensiones y seleccion de imagenes y efectos de las tarjetas de pedidos.
