# Prompt 1

## Codex 5.3
You are an experienced AI powered software engineer working with Spec Driven Development methodology.

This is the US that needs to be implemented
Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:

Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.

Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.

Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.

Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.

Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.

Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.

Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.

Notas:

La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.

Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:

Implementar la interfaz de usuario para el formulario de añadir candidato.

Desarrollar el backend necesario para procesar la información ingresada en el formulario.

Asegurar la seguridad y privacidad de los datos del candidato.

Please create the 3 ticket tasks from the US that needs to be done. Enhance them to the point that AI have all the context and requirements in order to implement it completely in a succesful way.
Create .md files within a docs/tasks folder

Do not implement code just yet


# Prompt 2

## Codex 5.3
Update them taking into account that backend needs to create the new table through migration file and command.
CORS would be necessary to implement.
Use SOLID principles with the use of controllers, routes and clean architecture. Frontend and backend
Store PDFs files in public files in frontend so I can reuse them


# Prompt 3

## Codex 5.3
Please execute in this order
@docs/tasks/01-backend-candidate-intake-api.md,
@docs/tasks/02-frontend-add-candidate-flow.md,
@docs/tasks/03-e2e-hardening-and-spec-evidence.md


# Prompt 4

## Codex 5.3
Let's do some adjustments

Interfaces for ports or repositories should be defined in domain, and implemented in infrastructure

Usecases should be within application folder

Controllers belong to infrastructure