# Contador SRI · EDM Solutions

App web para contabilidad e impuestos en Ecuador: comprobantes del SRI, formulario 104, facturación, cartera, nómina y contabilidad.

## Activar las cuentas de usuarios

1. En [Firebase](https://console.firebase.google.com) cree un proyecto nuevo, separado de otras apps.
2. En **Authentication > Método de acceso**, active **Correo electrónico/contraseña**.
3. Cree la base en **Firestore Database** en modo de producción.
4. En **Firestore Database > Reglas**, pegue el contenido de `firestore.rules`. Cambie `CORREO_DEL_ADMINISTRADOR` por su correo, en minúsculas, y publique.
5. En **Configuración del proyecto > Tus apps**, registre una app web y copie los datos de `firebaseConfig` en `config.js`.
6. Abra la app, cree su cuenta con ese correo, toque **Verificar mi correo** y abra el enlace que le llega. Después toque **Revisar otra vez**.

Los demás usuarios se registran solos y quedan pendientes. Se aprueban o suspenden en **Menú > Administración global**.

No suba a este repositorio archivos .p12, respaldos ni comprobantes de clientes.

## Límites

- Desde el navegador no se puede autorizar facturas en el SRI ni descargar sus XML. Para eso se usa `ContadorSRI.exe`.
- Los adjuntos admiten hasta 3 MB por archivo; las fotos se reducen solas.
- Si dos equipos editan lo mismo a la vez, queda lo último que se guardó.
