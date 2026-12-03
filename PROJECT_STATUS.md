# Warzone Mobile — estado del proyecto

Este archivo es la bitácora de continuidad del proyecto. Actualizarlo en cada sesión para poder retomar el trabajo sin depender del historial del chat.

## Identidad y objetivo
- Nombre: Warzone Mobile.
- Repositorio: https://github.com/mimtrix2236-png/Warzone-Mobile
- Plataforma objetivo: Android (APK).
- Género: shooter táctico 3D en primera persona.
- Primera entrega: modo individual, sin multijugador.
- Tecnología actual: Vite + Three.js + Capacitor + GitHub Actions.
- Prioridad de rendimiento: teléfonos Android de gama de entrada; mantener geometría, luces y efectos moderados.

## Alcance de la primera versión
- Mapa 3D original de entrenamiento con edificios, paredes y coberturas.
- Movimiento FPS: caminar, desplazamiento lateral, correr, saltar y agacharse.
- Tres armas iniciales: pistola, rifle de asalto y escopeta.
- Apuntar, disparar, retroceso, recarga y cambio de arma.
- Objetivos de práctica y HUD.
- Controles táctiles: joystick izquierdo, mirar deslizando a la derecha y botones de acción.
- Menú de pausa y reinicio.
- APK Android instalable para pruebas reales.

## Decisiones
- Mantener este proyecto separado de StickMaster, Nextel, Cantar y los demás repositorios.
- No copiar mapas, modelos, sonidos, marcas ni recursos protegidos de otros juegos. Crear identidad y recursos propios.
- No agregar multijugador hasta que el modo individual sea estable.
- No anunciar un APK como listo hasta que GitHub Actions termine correctamente y el artefacto esté disponible.

## Estado al 2026-12-03
- Repositorio creado y accesible.
- Base de la aplicación web 3D, interfaz HUD y controles iniciales guardados en la rama main.
- Workflow de Android creado.
- Dos ejecuciones iniciales de GitHub Actions fallaron durante la preparación de Node.js porque el workflow intentaba activar caché npm sin un archivo lock presente.
- Se quitó la caché automática de npm para corregir ese bloqueo.
- Compilación Android completada correctamente en la ejecución #3 de GitHub Actions (run ID 47169297961).
- Se generó y publicó el artefacto `Warzone-Mobile-debug-apk` (APK de depuración, aproximadamente 3.52 MB; artefacto disponible durante 30 días desde el 2026-12-03).
- Esta compilación confirma que el proyecto web compila, Capacitor genera/sincroniza Android y Gradle produce el APK. Falta instalarlo y probarlo físicamente en el teléfono.

## Próximos pasos
1. Confirmar que la compilación web termina correctamente.
2. Corregir cualquier error de Capacitor/Gradle y conseguir una compilación Android exitosa.
3. Revisar errores de JavaScript y probar la escena y controles.
4. Entregar el APK de depuración para probarlo en el teléfono.
5. Recoger observaciones y corregir movimiento, colisiones, sensibilidad y controles.
6. Mejorar modelos de armas, animaciones, audio, efectos e iluminación sin penalizar el rendimiento.
7. Recién después planificar bots y multijugador.

## Regla de continuidad
Antes de cada nueva tanda de cambios, leer este archivo y revisar los últimos commits y ejecuciones de Actions. Después de cada tanda, actualizar este archivo con: cambios realizados, errores detectados, resultado de compilación, enlace del APK si existe y próximos pasos. El repositorio es la fuente persistente del proyecto; el chat solo sirve para coordinar.
