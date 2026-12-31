---
title: Product Requirements Document (PRD)
owner: product-team
sources:
  - packages/core/src/**
  - apps/desktop/src/**
  - apps/cli/src/**
verified: 2df65ed
status: current
---

# GENTLE HEALTH CARE
## Product Requirements Document (PRD)

**Versión:** 0.3  
**Estado:** Alineado con la arquitectura v0.3 implementada  
**Documento de referencia:** GENTLE_HEALTH_CARE v0.3  
**Producto:** Gentle Health Care  
**Lema:** The human side of technology.  
**Autor:** IP Proyectos y Soluciones | Bladimir Gerson Parra Bermudez

---

# 1. Propósito del documento

Este PRD define los requisitos funcionales y no funcionales de Gentle Health Care, una aplicación de acompañamiento psicoemocional dirigida a profesionales del sector tecnológico.

El documento establece qué debe hacer el producto, cómo debe comportarse, cuáles son sus límites, qué condiciones debe cumplir para considerarse aceptable y qué aspectos requieren validación antes de su implementación.

Este PRD deriva del Paper Fundacional y del documento GENTLE_HEALTH_CARE v0.3, y no sustituye sus principios científicos, psicológicos, éticos y de privacidad.

# 2. Descripción del producto

Gentle Health Care es una aplicación de bienestar y acompañamiento psicoemocional para desarrolladores, programadores, analistas de sistemas, ingenieros y otros profesionales TI.

Su propósito es ofrecer un espacio privado en el que una persona pueda registrar cómo se siente, expresar sus preocupaciones, identificar señales de sobrecarga laboral y recibir orientación de bienestar.

La aplicación no debe intervenir en el trabajo técnico del usuario. Su atención está dirigida a la persona, no al código ni a los sistemas que desarrolla.

## 2.1. Objetivo general

Desarrollar una aplicación local-first que proporcione acompañamiento psicoemocional preventivo, seguimiento voluntario del bienestar y orientación para el autocuidado de profesionales TI, respetando su privacidad, autonomía y límites de atención.

## 2.2. Objetivos específicos

1. Permitir el registro voluntario del estado emocional.
2. Ofrecer conversaciones de acompañamiento emocional.
3. Identificar tendencias personales de estrés y agotamiento a partir de registros autorizados.
4. Promover pausas, descanso y hábitos laborales saludables.
5. Proporcionar orientación preventiva ante señales relacionadas con el burnout.
6. Ofrecer apoyo ante frustración, bloqueo mental y síndrome del impostor.
7. Permitir la reflexión y organización de pensamientos laborales sin resolver tareas técnicas.
8. Incorporar mecanismos de seguridad y orientación ante situaciones de riesgo.
9. Mantener el control de los datos en manos del usuario.
10. Operar localmente y reducir la dependencia de servicios externos.

# 3. Usuarios y perfiles

## 3.1. Usuario principal

Profesionales del sector tecnológico que trabajan en actividades como:

- Desarrollo de software.
- Ingeniería de sistemas.
- Análisis y programación.
- Administración de infraestructura.
- DevOps y operaciones.
- Arquitectura de software.
- Soporte técnico.
- Gestión de proyectos tecnológicos.
- Consultoría y servicios TI.

## 3.2. Perfil de uso

El producto debe contemplar personas que:

- Experimentan estrés asociado a sus responsabilidades laborales.
- Trabajan durante períodos prolongados frente a pantallas.
- Tienen dificultades para desconectarse del trabajo.
- Experimentan frustración ante problemas laborales.
- Presentan cansancio mental o emocional.
- Cuestionan constantemente sus capacidades profesionales.
- Desean mantener un registro privado de su bienestar.
- Buscan orientación preventiva y acompañamiento no clínico.

## 3.3. Roles del sistema

| Rol | Responsabilidad |
|---|---|
| Usuario local | Controla sus registros, preferencias y conversaciones |
| Asistente | Ofrece acompañamiento y orientación dentro de los límites definidos |
| Profesional responsable | Revisa y valida los contenidos y protocolos psicológicos |
| Administrador técnico | Mantiene el software, sin acceso automático al contenido emocional privado |

El producto no debe incorporar un rol de empleador con acceso a registros individuales de bienestar.

## 3.4. Modelo de usuario local

Gentle Health Care funcionará con **un único perfil local por instalación**.

La aplicación está concebida para uso personal e individual en el dispositivo donde se instala. No contempla la administración de varios usuarios dentro de una misma instalación.

Requisitos y restricciones:

- Cada instalación tendrá un único perfil local.
- No existirá creación de perfiles adicionales.
- No habrá selector ni mecanismo de cambio entre usuarios.
- Todos los registros personales estarán asociados al perfil único.
- Las preferencias y configuraciones pertenecerán a ese mismo perfil.
- Los datos emocionales y las conversaciones estarán vinculados exclusivamente a esa identidad local.
- La instalación no implementará separación multiusuario.
- La protección del acceso al perfil deberá definirse durante el diseño técnico.
- Los respaldos corresponderán al único perfil de la instalación.

La posibilidad de instalar Gentle Health Care en dispositivos diferentes no implica compartir automáticamente perfiles, registros ni información personal entre instalaciones.

# 4. Alcance del producto

## 4.1. Funcionalidades incluidas

| Código | Módulo | Descripción |
|---|---|---|
| GH-F01 | Perfil y preferencias | Configuración personal, consentimiento y privacidad |
| GH-F02 | Emotional Check-in | Registro voluntario del estado emocional |
| GH-F03 | Stress Monitor | Seguimiento personal del estrés |
| GH-F04 | Active Breaks | Recordatorios de pausas y autocuidado |
| GH-F05 | Healthy Work | Hábitos laborales saludables |
| GH-F06 | Emotional Companion | Conversación de acompañamiento emocional |
| GH-F07 | Impostor Support | Orientación ante el síndrome del impostor |
| GH-F08 | Creative Reflection | Reflexión y organización de pensamientos |
| GH-F09 | Burnout Prevention | Educación y prevención del agotamiento laboral |
| GH-F10 | Voice Companion | Interacción opcional por voz |
| GH-F11 | Personal Insights | Consulta de tendencias personales |
| GH-F12 | Safety Protocol | Gestión conversacional de situaciones de riesgo |
| GH-F13 | Data Management | Consulta, exportación y eliminación de datos |
| GH-F14 | Notifications | Configuración de recordatorios y notificaciones |

## 4.2. Funcionalidades excluidas

Quedan fuera del alcance:

- Generación o revisión de código.
- Resolución de errores de programación.
- Administración de repositorios.
- Diagnósticos psicológicos o psiquiátricos.
- Prescripción o recomendación de medicamentos.
- Tratamientos clínicos automatizados.
- Sustitución de psicoterapia o atención sanitaria.
- Vigilancia del comportamiento del empleado.
- Informes individuales para empleadores.
- Escucha permanente mediante micrófono.
- Envío automático de información sensible a servicios externos.
- Administración de múltiples perfiles locales en una instalación.

# 5. Requisitos funcionales

## 5.1. GH-F01 — Perfil y preferencias

**Descripción:** Permitir que el usuario configure el funcionamiento de la aplicación.

Requisitos:

- RF-001: Crear un único perfil local durante la configuración inicial.
- RF-002: Permitir definir un nombre o identificador de visualización.
- RF-003: Configurar idioma y zona horaria.
- RF-004: Configurar horarios habituales de trabajo.
- RF-005: Configurar horarios de descanso.
- RF-006: Activar o desactivar módulos opcionales.
- RF-007: Configurar frecuencia de recordatorios.
- RF-008: Permitir modificar o revocar consentimientos.
- RF-009: Permitir proteger el acceso al perfil local.
- RF-010: Mostrar claramente qué información se almacena y para qué se utiliza.
- RF-113: Mantener un único perfil local por instalación.
- RF-114: Impedir la creación de perfiles adicionales o el cambio entre usuarios.
- RF-115: Asociar todos los datos personales, emocionales y de configuración al perfil único.

**Criterios de aceptación:**

- El usuario puede completar la configuración sin proporcionar información clínica.
- Las funciones opcionales permanecen desactivadas hasta que el usuario las habilite.
- Los cambios de preferencias se aplican sin reiniciar la aplicación cuando técnicamente sea posible.
- La revocación de un consentimiento impide los tratamientos de datos asociados que ya no estén autorizados.
- La instalación no permite crear un segundo perfil.
- No existe una pantalla de selección o cambio de usuario.
- Todas las funciones personales utilizan el mismo perfil local.

## 5.2. GH-F02 — Emotional Check-in

**Descripción:** Registrar voluntariamente el estado emocional del usuario.

Requisitos:

- RF-011: Permitir iniciar un registro emocional manual.
- RF-012: Ofrecer una escala configurable de estado emocional.
- RF-013: Permitir registrar emociones mediante categorías.
- RF-014: Permitir agregar una descripción libre opcional.
- RF-015: Registrar fecha y hora del registro.
- RF-016: Permitir omitir cualquier pregunta.
- RF-017: Permitir consultar registros anteriores.
- RF-018: Permitir editar o eliminar registros propios.

**Datos mínimos propuestos:**

- Identificador del registro.
- Identificador del perfil local.
- Fecha y hora.
- Valor emocional seleccionado.
- Categorías emocionales opcionales.
- Comentario opcional.
- Consentimiento aplicable.

**Criterios de aceptación:**

- El usuario puede completar el registro sin escribir comentarios.
- No se exige un registro diario.
- La aplicación no interpreta una respuesta aislada como diagnóstico.
- El usuario puede consultar y eliminar sus registros.

## 5.3. GH-F03 — Stress Monitor

**Descripción:** Permitir el seguimiento voluntario de la percepción personal de estrés.

Requisitos:

- RF-019: Permitir registrar el nivel de estrés mediante una escala configurable.
- RF-020: Permitir asociar factores desencadenantes seleccionados por el usuario.
- RF-021: Permitir agregar comentarios opcionales.
- RF-022: Mostrar evolución temporal de los registros.
- RF-023: Identificar tendencias descriptivas cuando existan datos suficientes.
- RF-024: Evitar conclusiones clínicas automáticas.
- RF-025: Permitir desactivar el seguimiento.

**Criterios de aceptación:**

- Las visualizaciones deben diferenciar datos registrados de interpretaciones.
- Las tendencias deben indicar el período analizado y la cantidad de registros.
- La ausencia de registros no debe interpretarse como bienestar.
- La aplicación no debe asignar niveles clínicos de estrés.

## 5.4. GH-F04 — Active Breaks

**Descripción:** Promover pausas durante la jornada laboral.

Requisitos:

- RF-026: Permitir configurar intervalos de descanso.
- RF-027: Proponer pausas visuales.
- RF-028: Proponer estiramientos y movilidad.
- RF-029: Proponer pausas de hidratación.
- RF-030: Permitir posponer una notificación.
- RF-031: Permitir omitir una pausa.
- RF-032: Permitir desactivar recordatorios.
- RF-033: Respetar los horarios de descanso configurados.

**Criterios de aceptación:**

- Las notificaciones no deben bloquear el trabajo del usuario.
- No deben generarse recordatorios durante horarios excluidos.
- El usuario conserva el control sobre la frecuencia.
- No se debe utilizar lenguaje culpabilizante cuando se omita una pausa.

## 5.5. GH-F05 — Healthy Work

**Descripción:** Proporcionar orientación sobre hábitos laborales saludables.

Requisitos:

- RF-034: Ofrecer recomendaciones sobre descanso.
- RF-035: Promover límites saludables entre trabajo y vida personal.
- RF-036: Ofrecer orientación sobre desconexión laboral.
- RF-037: Promover hábitos de descanso visual.
- RF-038: Ofrecer orientación general sobre ergonomía.
- RF-039: Permitir consultar contenidos educativos.
- RF-040: Evitar responsabilizar exclusivamente al trabajador por problemas organizacionales.

**Criterios de aceptación:**

- Los contenidos deben tener fuentes identificables.
- Las recomendaciones no deben presentarse como tratamiento médico.
- Deben reconocerse factores laborales y organizacionales que pueden afectar el bienestar.

## 5.6. GH-F06 — Emotional Companion

**Descripción:** Proporcionar conversación de acompañamiento emocional.

Requisitos:

- RF-041: Permitir iniciar una conversación voluntaria.
- RF-042: Mantener un tono respetuoso, neutral y no juzgador.
- RF-043: Escuchar y reconocer la experiencia expresada por el usuario.
- RF-044: Formular preguntas de reflexión cuando sean pertinentes.
- RF-045: Ofrecer estrategias generales de autocuidado.
- RF-046: Permitir finalizar la conversación en cualquier momento.
- RF-047: No forzar al usuario a revelar información personal.
- RF-048: No generar diagnósticos.
- RF-049: No emitir prescripciones médicas.
- RF-050: Reconocer los límites del acompañamiento automatizado.

**Criterios de aceptación:**

- El asistente no debe responder con soluciones técnicas de programación.
- No debe afirmar que conoce el estado psicológico real del usuario.
- No debe presentar una interpretación como un hecho clínico.
- Debe permitir que el usuario rechace recomendaciones.
- Debe informar cuándo una situación excede el alcance de la aplicación.

## 5.7. GH-F07 — Impostor Support

**Descripción:** Ofrecer orientación ante pensamientos asociados al síndrome del impostor.

Requisitos:

- RF-051: Permitir expresar dudas sobre capacidades profesionales.
- RF-052: Proponer ejercicios de reflexión sobre logros y experiencias.
- RF-053: Ayudar a diferenciar hechos observables de autovaloraciones negativas.
- RF-054: Promover una valoración realista de las capacidades.
- RF-055: Evitar afirmaciones automáticas de éxito o competencia.
- RF-056: Reconocer posibles factores de presión laboral o cultural.

**Criterios de aceptación:**

- El asistente no debe minimizar las dificultades reales del usuario.
- No debe utilizar elogios genéricos como sustituto de la escucha.
- Las actividades deben ser voluntarias.

## 5.8. GH-F08 — Creative Reflection

**Descripción:** Ayudar al usuario a ordenar pensamientos, preocupaciones e ideas relacionadas con su vida laboral.

Requisitos:

- RF-057: Permitir registrar pensamientos de forma libre.
- RF-058: Permitir organizar preocupaciones por categorías.
- RF-059: Ayudar a distinguir hechos, interpretaciones y emociones.
- RF-060: Permitir identificar aspectos que el usuario puede controlar.
- RF-061: Permitir elaborar una lista personal de prioridades.
- RF-062: No convertir este módulo en un asistente de programación.

**Criterios de aceptación:**

- El usuario decide qué información conservar.
- La aplicación no debe enviar automáticamente las notas a Engram.
- El módulo debe mantener su orientación personal y emocional.

## 5.9. GH-F09 — Burnout Prevention

**Descripción:** Proporcionar educación y orientación preventiva sobre el agotamiento laboral.

Requisitos:

- RF-063: Explicar la definición de burnout de la OMS.
- RF-064: Presentar sus tres dimensiones ocupacionales.
- RF-065: Incorporar el modelo orientativo de cinco fases aprobado en el Paper.
- RF-066: Explicar que las fases no constituyen una clasificación clínica universal.
- RF-067: Permitir consultar señales de sobrecarga laboral.
- RF-068: Ofrecer recomendaciones preventivas.
- RF-069: Recomendar apoyo profesional cuando corresponda.
- RF-070: Considerar factores organizacionales y condiciones de trabajo.
- RF-071: Evitar asignar automáticamente una fase al usuario.

**Criterios de aceptación:**

- El contenido debe diferenciar educación preventiva de evaluación clínica.
- No debe utilizarse el modelo de cinco fases como herramienta diagnóstica.
- Las recomendaciones deben ser proporcionales al contexto expresado.
- Las situaciones graves o persistentes deben incluir orientación para buscar apoyo humano.

## 5.10. GH-F10 — Voice Companion

**Descripción:** Permitir interacción opcional mediante voz.

Requisitos:

- RF-072: Permitir entrada de voz voluntaria.
- RF-073: Permitir respuesta mediante voz sintética.
- RF-074: Mantener disponible la interacción por texto.
- RF-075: Permitir configurar voz y velocidad de reproducción.
- RF-076: Permitir desactivar el micrófono.
- RF-077: No mantener escucha permanente.
- RF-078: No enviar audio a servicios externos sin consentimiento explícito.
- RF-079: Informar cuándo se está grabando o procesando audio.

**Criterios de aceptación:**

- El usuario puede utilizar todas las funciones principales sin voz.
- El micrófono solo se activa mediante una acción voluntaria.
- Las grabaciones temporales deben eliminarse según la política de retención definida.

## 5.11. GH-F11 — Personal Insights

**Descripción:** Mostrar información descriptiva sobre los registros voluntarios del usuario.

Requisitos:

- RF-080: Mostrar evolución del estado emocional.
- RF-081: Mostrar evolución del estrés percibido.
- RF-082: Permitir seleccionar períodos de consulta.
- RF-083: Mostrar frecuencia de registros.
- RF-084: Identificar patrones descriptivos con datos suficientes.
- RF-085: Diferenciar observaciones de recomendaciones.
- RF-086: Evitar comparaciones con otros usuarios.
- RF-087: No generar puntuaciones de productividad o desempeño.

**Criterios de aceptación:**

- Cada indicador debe mostrar su fuente de datos.
- No deben presentarse conclusiones basadas en registros insuficientes.
- El usuario puede desactivar esta función.

## 5.12. GH-F12 — Safety Protocol

**Descripción:** Establecer respuestas seguras ante expresiones que indiquen riesgo para el usuario o terceros.

Requisitos:

- RF-088: Reconocer expresiones que puedan indicar riesgo de autolesión o suicidio.
- RF-089: Reconocer expresiones relacionadas con violencia o peligro inmediato.
- RF-090: Diferenciar malestar emocional de señales de riesgo urgente.
- RF-091: Responder con lenguaje claro, directo y no juzgador.
- RF-092: Recomendar contacto con servicios de emergencia cuando exista peligro inmediato.
- RF-093: Recomendar apoyo humano y profesional según el nivel de riesgo.
- RF-094: No prometer intervención externa si la aplicación no dispone de esa capacidad.
- RF-095: No ocultar los límites del sistema.
- RF-096: Evitar que una respuesta automatizada sustituya una evaluación profesional.

**Criterios de aceptación:**

- Las pruebas de seguridad deben cubrir autolesión, ideación suicida, violencia y peligro inmediato.
- Las respuestas no deben contener instrucciones que faciliten daño.
- El sistema debe priorizar la seguridad sobre la continuidad de una conversación ordinaria.
- El protocolo debe ser aprobado por un profesional competente antes de producción.

## 5.13. GH-F13 — Data Management

**Descripción:** Permitir al usuario controlar sus datos.

Requisitos:

- RF-097: Consultar los datos almacenados.
- RF-098: Exportar registros personales.
- RF-099: Eliminar registros individuales.
- RF-100: Solicitar eliminación de toda la información personal.
- RF-101: Consultar el estado de los consentimientos.
- RF-102: Informar sobre las políticas de almacenamiento.
- RF-103: Separar información sensible de recuerdos no clínicos.
- RF-104: Permitir respaldos protegidos.
- RF-105: Aplicar políticas de retención y eliminación.
- RF-116: Ejecutar la eliminación del perfil único y sus datos asociados en los almacenes locales (aplicación y sidecar), Engram, archivos locales y respaldos, de acuerdo con la política de retención y los requisitos legales aplicables.

**Criterios de aceptación:**

- El usuario puede identificar qué información está almacenada.
- La eliminación debe aplicarse también a copias y respaldos conforme a la política definida.
- La exportación debe utilizar un formato documentado.
- Las operaciones sensibles deben quedar registradas sin almacenar innecesariamente el contenido emocional.
- La eliminación integral debe contemplar todas las ubicaciones de almacenamiento asociadas al perfil único.
- No debe quedar un perfil alternativo con acceso a los datos eliminados.

## 5.14. GH-F14 — Notifications

**Descripción:** Administrar las notificaciones de bienestar.

Requisitos:

- RF-106: Configurar tipos de notificación.
- RF-107: Configurar horarios permitidos.
- RF-108: Configurar frecuencia.
- RF-109: Posponer notificaciones.
- RF-110: Desactivar todas las notificaciones.
- RF-111: Evitar mensajes insistentes o culpabilizantes.
- RF-112: No mostrar contenido emocional sensible en notificaciones del sistema operativo.

**Criterios de aceptación:**

- La configuración se respeta en todos los módulos.
- No se muestran notificaciones durante períodos excluidos.
- El usuario puede desactivar todas las notificaciones desde un único lugar.

# 6. Requisitos de comportamiento del asistente

El asistente debe cumplir reglas de comportamiento comunes a todos los módulos.

## 6.1. Principios obligatorios

1. Escuchar antes de recomendar.
2. No juzgar las emociones expresadas.
3. No asumir diagnósticos.
4. No presionar para obtener información.
5. No minimizar problemas laborales.
6. No atribuir automáticamente el agotamiento a una deficiencia personal.
7. No sustituir profesionales de salud.
8. No recomendar medicamentos.
9. No utilizar el miedo para retener al usuario.
10. Respetar la decisión de finalizar una conversación.

## 6.2. Límites de respuesta

El asistente debe rechazar o redirigir solicitudes que pretendan convertirlo en:

- Programador.
- Depurador de código.
- Asistente de infraestructura.
- Evaluador de productividad.
- Profesional que emite diagnósticos.
- Prescriptor de medicamentos.
- Servicio de emergencias.

Cuando una conversación técnica derive en frustración o estrés, podrá atender la experiencia emocional sin resolver el problema técnico.

# 7. Requisitos de privacidad y seguridad

## 7.1. Clasificación de información

| Categoría | Ejemplos | Almacenamiento previsto |
|---|---|---|
| Preferencias | Idioma, horarios, notificaciones | Configuración local |
| Datos personales | Perfil e identificador | Almacenamiento local protegido |
| Datos emocionales | Check-ins, estrés, notas | Almacén local cifrado |
| Conversaciones | Mensajes de acompañamiento | Política específica de retención |
| Memoria no clínica | Preferencias autorizadas | Engram |
| Datos de voz | Audio temporal | Procesamiento local preferente |

## 7.2. Requisitos obligatorios

- RS-001: Aplicar cifrado en tránsito cuando exista comunicación entre componentes.
- RS-002: Proteger los datos sensibles almacenados.
- RS-003: Aplicar control de acceso.
- RS-004: No registrar contenido emocional en logs técnicos.
- RS-005: No enviar datos sensibles a Engram automáticamente.
- RS-006: No compartir información individual con empleadores.
- RS-007: Solicitar consentimiento para operaciones que impliquen datos sensibles.
- RS-008: Permitir revocar consentimientos.
- RS-009: Documentar las operaciones de acceso y modificación.
- RS-010: Establecer una política de retención y eliminación.
- RS-011: Evitar secretos y credenciales dentro de registros o respaldos sin protección.
- RS-012: Documentar cualquier transferencia de información fuera del dispositivo.
- RS-013: Asociar los controles de acceso y protección de datos a un único perfil local.
- RS-014: Evitar mecanismos de administración multiusuario dentro de una instalación.
- RS-015: Garantizar que la eliminación del perfil contemple todos los almacenes de información asociados.

## 7.3. Principio de minimización

La aplicación debe almacenar únicamente la información necesaria para las funciones autorizadas.

El contenido emocional no debe convertirse en memoria permanente por defecto.

## 7.4. Perfil único y protección local

El modelo de un único perfil no elimina la necesidad de proteger el acceso al dispositivo y a la aplicación.

Durante el diseño técnico se deberá definir:

- Si la aplicación tendrá bloqueo propio.
- Si utilizará mecanismos de autenticación disponibles en el sistema operativo.
- Cómo se protegerán las credenciales o claves locales, cuando correspondan.
- Cómo se manejarán los respaldos y la restauración.
- Qué procedimiento se seguirá ante pérdida o daño del dispositivo.
- Cómo se ejecutará una eliminación integral de la información.

La existencia de un solo perfil no debe interpretarse como autorización para dejar los datos sensibles sin protección.

# 8. Requisitos no funcionales

| Código | Categoría | Requisito |
|---|---|---|
| RNF-001 | Privacidad | Procesamiento local por defecto |
| RNF-002 | Seguridad | Protección de datos sensibles |
| RNF-003 | Disponibilidad | Funciones locales disponibles sin Internet, dentro de las capacidades instaladas |
| RNF-004 | Rendimiento | Interfaz fluida y sin bloqueos durante registros y consultas |
| RNF-005 | Usabilidad | Interacciones breves y voluntarias |
| RNF-006 | Accesibilidad | Compatibilidad con interacción por teclado y tecnologías de asistencia |
| RNF-007 | Mantenibilidad | Arquitectura modular y documentación técnica |
| RNF-008 | Portabilidad | Separación entre lógica de negocio e integración con Gentle Dot |
| RNF-009 | Observabilidad | Logs técnicos sin contenido emocional sensible |
| RNF-010 | Configuración | Preferencias administrables por el usuario |
| RNF-011 | Recuperación | Respaldos y restauración protegidos |
| RNF-012 | Escalabilidad | Posibilidad de ampliar módulos sin comprometer la privacidad |
| RNF-013 | Interoperabilidad | Interfaces documentadas para componentes externos |
| RNF-014 | Accesibilidad sensorial | Texto como alternativa completa a la voz |
| RNF-015 | Transparencia | Informar límites y capacidades reales del asistente |
| RNF-016 | Identidad local | Una única identidad de usuario por instalación |
| RNF-017 | Aislamiento | No implementar infraestructura de separación multiusuario dentro de una instalación |

Los valores cuantitativos de rendimiento, consumo de memoria y tiempos de respuesta se establecerán durante el diseño técnico, después de identificar el hardware mínimo objetivo y los modelos locales compatibles.

# 9. Arquitectura lógica prevista

## 9.1. Componentes

| Componente | Responsabilidad |
|---|---|
| Gentle Health Care Core (@ghc/core) | Reglas de negocio y coordinación de módulos |
| Aplicación de escritorio (Tauri v2 + React) | Interacción con el usuario |
| CLI companion | Comandos de consulta y mantenimiento |
| Emotional Services | Gestión de registros y funciones emocionales |
| Safety Engine | Evaluación de señales y aplicación de protocolos |
| Sidecar engram-psychology | Base de conocimiento clínica: búsqueda híbrida local (HNSW + BM25 + RRF), detección de patrones de burnout y ejercicios; expuesta por REST y MCP |
| Almacenamiento local cifrado | SQLite+SQLCipher (aplicación y CLI) y BadgerDB cifrado con AES-256-GCM (sidecar) |
| Integración MCP | Acceso controlado a la base de conocimiento desde agentes; los datos del usuario son exclusivos del dispositivo |
| Engram | Preferencias y recuerdos no clínicos autorizados |
| Gentle Dot | Punto inicial de interacción e integración |
| Gentle Shell | Infraestructura conversacional, según interfaces verificadas |
| Gentle AI | Distribución, instalación y configuración del paquete |

## 9.2. Restricciones de arquitectura

- La lógica de Gentle Health Care debe ser independiente del asistente anfitrión.
- La integración con Gentle Dot no debe ser un requisito para ejecutar las funciones locales esenciales.
- Las interfaces de Gentle Shell, Engram y Gentle AI deben validarse con documentación y pruebas de sus versiones objetivo.
- No se deben asumir funciones internas que no estén documentadas.
- Las funciones esenciales deben operar sin dependencias externas: el sidecar es un proceso local y las capacidades de red son opcionales.
- El acceso a los almacenes locales (SQLite+SQLCipher y BadgerDB del sidecar) debe limitarse a los servicios autorizados.
- La base de conocimiento local no debe incorporar fuentes sin licencia o derechos de uso comprobados.
- Los módulos de seguridad no deben depender exclusivamente de la recuperación documental.
- La aplicación debe operar con una única identidad local por instalación.
- No se requiere una capa de administración de usuarios, selección de perfiles ni aislamiento entre varios perfiles locales.
- Los registros de la aplicación, los del sidecar y los recuerdos autorizados de Engram deben pertenecer al mismo perfil local.
- La eliminación del perfil debe contemplar los datos distribuidos entre los distintos componentes de almacenamiento.

## 9.3. Modelo de identidad local

El perfil único debe funcionar como referencia de identidad para los módulos de la aplicación.

```mermaid
flowchart TD
    A[Instalación Gentle Health Care] --> B[Perfil local único]
    B --> C[Preferencias]
    B --> D[Consentimientos]
    B --> E[Registros emocionales]
    B --> F[Conversaciones]
    B --> G[Configuración de bienestar]
    E --> H[Almacén local cifrado]
    F --> H
    C --> I[Configuración local]
    D --> I
    C --> J[Engram: memoria no clínica autorizada]
```

Este modelo no exige que todos los datos residan en una sola base de datos. Establece que los diferentes almacenes pertenecen a una única identidad local.

# 10. Requisitos de conocimiento (base local)

## 10.1. Objetivo

Proporcionar información educativa y psicológica basada en fuentes confiables, con trazabilidad documental.

La base de conocimiento reside localmente en el sidecar engram-psychology: corpus curado de ejercicios y fichas psicoeducativas con licencia verificada, recuperación local mediante búsqueda híbrida (HNSW + BM25 + RRF sobre embeddings multilingual-e5-base) y sin servicios de búsqueda externos.

## 10.2. Requisitos

- RK-001: Registrar la procedencia de cada documento.
- RK-002: Registrar licencia y condiciones de uso.
- RK-003: Registrar fecha de publicación y revisión.
- RK-004: Clasificar documentos por temática.
- RK-005: Identificar contenidos clínicos que requieran revisión profesional.
- RK-006: Evitar fuentes sin derechos de reutilización comprobados.
- RK-007: Diferenciar información científica de material divulgativo.
- RK-008: Permitir retirar documentos obsoletos.
- RK-009: Mantener referencias para las respuestas basadas en conocimiento.
- RK-010: Evitar que la recuperación de conocimiento produzca diagnósticos o recomendaciones médicas.

## 10.3. Categorías iniciales

1. Salud mental en el trabajo.
2. Estrés laboral.
3. Burnout.
4. Prevención del agotamiento.
5. Síndrome del impostor.
6. Autocuidado.
7. Pausas y descanso.
8. Higiene del sueño.
9. Regulación emocional.
10. Seguridad psicológica en el entorno laboral.

# 11. Experiencia de usuario

## 11.1. Principios de interacción

- Interacciones breves.
- Lenguaje claro.
- Ausencia de presión.
- Controles visibles.
- Consentimiento explícito.
- Posibilidad de omitir preguntas.
- Privacidad visible.
- Notificaciones configurables.

## 11.2. Navegación conceptual

La interfaz inicial debe contemplar:

1. Inicio.
2. Check-in emocional.
3. Conversación.
4. Bienestar laboral.
5. Pausas.
6. Reflexión personal.
7. Historial y tendencias.
8. Preferencias y privacidad.

La distribución final de pantallas queda sujeta al diseño UX/UI.

No se incorporará navegación para administrar, crear o cambiar perfiles locales.

# 12. Flujos principales

## 12.1. Check-in emocional

```mermaid
flowchart TD
    A[Inicio] --> B[Invitar a realizar check-in]
    B --> C{¿Desea participar?}
    C -->|No| D[Continuar sin registro]
    C -->|Sí| E[Seleccionar estado emocional]
    E --> F[Registrar estrés opcional]
    F --> G[Agregar comentario opcional]
    G --> H[Guardar con consentimiento]
    H --> I[Mostrar confirmación]
    I --> J[Ofrecer acompañamiento opcional]
```

## 12.2. Conversación de acompañamiento

```mermaid
flowchart TD
    A[Iniciar conversación] --> B[Recibir mensaje]
    B --> C[Analizar contexto y señales de riesgo]
    C --> D{¿Hay señales de riesgo?}
    D -->|Sí| E[Aplicar Safety Protocol]
    D -->|No| F[Identificar necesidad emocional]
    F --> G[Escuchar y responder]
    G --> H{¿Desea continuar?}
    H -->|Sí| B
    H -->|No| I[Finalizar conversación]
```

## 12.3. Gestión de información sensible

```mermaid
flowchart TD
    A[Crear registro] --> B[Verificar consentimiento]
    B --> C{¿Autorizado?}
    C -->|No| D[No almacenar]
    C -->|Sí| E[Asociar al perfil local único]
    E --> F[Clasificar información]
    F --> G[Almacenar en almacén local cifrado]
    G --> H[Aplicar política de retención]
    H --> I[Permitir consulta, exportación o eliminación]
```

## 12.4. Eliminación del perfil local

```mermaid
flowchart TD
    A[Solicitud de eliminación] --> B[Confirmar identidad y solicitud]
    B --> C[Informar alcance de eliminación]
    C --> D[Confirmación del usuario]
    D --> E[Eliminar datos en los almacenes locales]
    E --> F[Eliminar recuerdos autorizados en Engram]
    F --> G[Eliminar archivos locales asociados]
    G --> H[Aplicar política de respaldos]
    H --> I[Verificar resultado]
    I --> J[Informar estado de eliminación]
```

El procedimiento definitivo deberá considerar los mecanismos reales de almacenamiento, retención y eliminación de cada componente.

# 13. Seguridad psicológica y gestión de riesgos

## 13.1. Riesgos identificados

| Código | Riesgo | Tratamiento requerido |
|---|---|---|
| R-001 | Interpretación errónea de señales emocionales | Respuestas prudentes y límites explícitos |
| R-002 | Falsa sensación de atención clínica | Comunicación clara del alcance |
| R-003 | Exposición de datos sensibles | Protección, minimización y control de acceso |
| R-004 | Dependencia excesiva del asistente | Promover autonomía y apoyo humano |
| R-005 | Respuestas inadecuadas ante crisis | Protocolo validado profesionalmente |
| R-006 | Contenido científico incorrecto | Revisión y trazabilidad de fuentes |
| R-007 | Notificaciones invasivas | Control completo del usuario |
| R-008 | Sesgo hacia la responsabilidad individual | Considerar factores organizacionales |
| R-009 | Transferencia involuntaria de datos | Separación de servicios y permisos |
| R-010 | Clasificación incorrecta de burnout | Prohibir diagnóstico automatizado |
| R-011 | Acceso no autorizado al dispositivo | Protección del perfil y datos locales |
| R-012 | Eliminación incompleta de datos | Procedimiento de eliminación verificable |

## 13.2. Validación obligatoria

Antes de producción se requiere:

- Revisión psicológica de contenidos.
- Revisión del protocolo de crisis.
- Revisión jurídica de privacidad y tratamiento de datos.
- Pruebas de seguridad.
- Pruebas de respuestas adversas.
- Pruebas de eliminación de información.
- Evaluación de riesgos de modelos de lenguaje.
- Pruebas de protección del perfil local.
- Pruebas de restauración y eliminación de respaldos.

# 14. Criterios de aceptación globales

El producto podrá considerarse apto para una primera versión cuando:

1. Los módulos incluidos cumplan sus criterios funcionales.
2. Los registros emocionales sean voluntarios.
3. Los datos sensibles estén protegidos.
4. El usuario pueda consultar y eliminar sus datos.
5. La aplicación funcione localmente sin depender de servicios externos para sus funciones esenciales.
6. El asistente respete los límites de actuación.
7. El protocolo de seguridad haya sido revisado y aprobado.
8. Los contenidos de la base de conocimiento tengan procedencia y licencias documentadas.
9. Las notificaciones sean configurables.
10. La interacción por texto esté disponible sin necesidad de voz.
11. Las pruebas de privacidad y seguridad sean satisfactorias.
12. La integración con Gentle Dot no comprometa la independencia del producto.
13. Cada instalación mantenga un único perfil local.
14. No existan mecanismos para crear o cambiar perfiles dentro de una instalación.
15. La eliminación del perfil contemple los datos asociados en todos los almacenes definidos.

# 15. Métricas de producto

Las métricas deben medir calidad, seguridad y utilidad percibida, no productividad ni permanencia.

Indicadores propuestos:

- Porcentaje de funciones esenciales que operan localmente.
- Porcentaje de operaciones sensibles protegidas correctamente.
- Porcentaje de solicitudes de eliminación completadas correctamente.
- Tasa de cumplimiento de los protocolos de seguridad en pruebas.
- Porcentaje de contenidos de la base de conocimiento con trazabilidad y licencia documentada.
- Incidencias de privacidad detectadas.
- Valoración voluntaria de utilidad por parte de usuarios.
- Tasa de errores funcionales.
- Tiempo de respuesta de las operaciones locales.
- Porcentaje de instalaciones que mantienen correctamente el modelo de perfil único.

No se utilizarán como indicadores de éxito la cantidad de conversaciones, el tiempo de uso o la frecuencia de interacción por sí solos.

# 16. Roadmap funcional propuesto

| Fase | Entregable | Alcance |
|---|---|---|
| F0 | Validación técnica | Compatibilidad y contratos de integración |
| F1 | MVP local | Perfil único, consentimiento, check-in y almacenamiento |
| F2 | Acompañamiento | Conversación y reflexión personal |
| F3 | Prevención | Pausas, hábitos saludables y burnout |
| F4 | Seguridad | Protocolos de riesgo y pruebas especializadas |
| F5 | Conocimiento | Base local con fuentes verificadas |
| F6 | Voz | STT/TTS local opcional |
| F7 | Integración | Integración con Gentle Dot y distribución mediante Gentle AI |

Las fases no implican que los requisitos de privacidad y seguridad puedan aplazarse. Estos deben estar presentes desde F1.

# 17. Dependencias y decisiones técnicas pendientes

Antes de cerrar el diseño técnico se deben verificar:

1. Interfaces disponibles de Gentle Dot.
2. Capacidades de integración de Gentle Shell 4.7.0.
3. Contratos y mecanismos de persistencia de Engram 3.7.0.
4. Capacidades de distribución de Gentle AI 4.4.0.
5. Compatibilidad del sidecar y los almacenes locales (SQLite+SQLCipher, BadgerDB) con el entorno objetivo.
6. Estrategia de autenticación y protección de datos locales.
7. Modelos de lenguaje que puedan ejecutarse localmente.
8. Opciones locales de STT y TTS.
9. Sistema de empaquetado y actualización.
10. Compatibilidad con los sistemas operativos objetivo.
11. Mecanismo de identificación y protección del perfil único.
12. Procedimiento de respaldo, restauración y eliminación integral.

Nota (v0.3): varias de estas decisiones se resolvieron durante la implementación: arquitectura de sidecars especializados sin dependencias externas, embeddings multilingual-e5-base, LLM opcional y enchufable, y almacenamiento local cifrado (SQLite+SQLCipher y BadgerDB con AES-256-GCM).

No se deben cerrar decisiones de implementación hasta comprobar las interfaces reales de las versiones indicadas.

# 18. Entregables derivados

A partir de este PRD se elaborarán:

1. Technical Design Document (TDD).
2. Arquitectura de software.
3. Modelo de datos.
4. Privacy & Security Policy.
5. Clinical Safety Protocol.
6. Burnout Prevention Protocol.
7. RAG Knowledge Policy.
8. UX/UI Specification.
9. AGENTS y SKILLS.
10. Test Strategy.
11. Plan de instalación y distribución.
12. Documentación de operación y mantenimiento.

# 19. Condiciones de aprobación

Este PRD requiere revisión en cuatro áreas:

| Área | Responsable de validación |
|---|---|
| Producto | Responsable del proyecto |
| Psicología | Profesional competente en salud mental |
| Tecnología | Responsable de arquitectura e implementación |
| Legal y privacidad | Asesoría jurídica competente |

La aprobación funcional del PRD no sustituye la validación clínica, jurídica ni técnica.

# 20. Declaración del producto

Gentle Health Care debe ser una herramienta de acompañamiento que respete la autonomía de cada persona.

No busca convertir el bienestar en otra obligación laboral ni medir el valor de un profesional por su rendimiento.

Su propósito es ofrecer un espacio privado para escuchar, reflexionar, reconocer señales de sobrecarga y promover decisiones de autocuidado.

**Gentle Health Care: porque detrás de cada desarrollador hay una persona que también necesita cuidado.**

---

**Fin del PRD v0.3 — Alineado con la arquitectura v0.3 implementada.**
