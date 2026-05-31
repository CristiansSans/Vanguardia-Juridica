# Vanguardia Jurídica — Sistema de gestion de casos

Realizado con Vue 3 + Vuetify para el frontend y Express + Node.js para el back.

## Requerimiento de node

- Node.js 22 o mayor

## Como instalar

Ejecutar el comando de instalacion:
- npm run install:all

Y luego ejecutar el servidor local, este comando ejecutara tanto el front como el back
- npm run dev

## Usuarios de prueba

| Usuario  | Rol        | Contraseña |
|----------|------------|------------|
| Alan     | Abogado    | 1234       |
| Dario    | Abogado    | 1234       |
| Karina   | Abogado    | 1234       |
| Sara     | Asistente  | 1234       |
| Miguel   | Asistente  | 1234       |
| Roberto  | Asistente  | 1234       |

## Recomendaciones

Leer comentarios de los siguientes archivos donde explico temas de funcionalidad y como abordaria situaciones futuras:

- client\src\services\auth.js
- client\src\views\LoginView.vue
- client\src\views\DashboardView.vue
- client\src\services\api.js
- client\src\composables\useHelpers.js
- client\src\components\ErrorAlert.vue
- client\src\stores\theme.js
- server\src\seed.js
- server\src\middleware\auth.js
- server\index.js
- server\src\database.test.js
- server\src\routes\cases.js

- OJO deje un interval para los asistentes para simular cambios en tiempo real, en el codigo explico como lo haria con websockets.

- Deje un script que se puede correr con: npm run reset:seed, sirve para reiniciar la base de datos en memoria solo para este caso para facilitar pruebas.

- No utilice TypeScript ya que no estaba en los requerimientos, pero en un entorno real lo usaria sin problema segun los requerimientos y el alcance del proyecto como por ejemplo tipar contratos de API, roles de usuario y respuestas de error.

- Decidi no generar una instalacion de docker ya que considero que el proyecto es muy pequeño y no perder tiempo de instalacion en la prueba.

- Cree un test unitario de ejemplo para hacer referencia a buenas practicas dependiendo de los requerimientos y funcionalidades del proyecto, se puede utilizar con el siguiente comando:

- npm run test (desde la raiz de server)
- npm run test --prefix server (si estas en la raiz del proyecto)
