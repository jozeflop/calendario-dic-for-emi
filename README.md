# Calendario de Adviento para Emi

Repositorio previsto: https://github.com/jozeflop/calendario-dic-for-emi

Site: https://calendario-dic-for-emi.valentinalozano.chatgpt.site

## Desarrollo local

Requiere Node.js. No necesita instalar dependencias.

```powershell
npm run dev
```

Abrir http://127.0.0.1:4174/. Las puertas siguen la fecha y hora de Lima.

## Validacion y publicacion

```powershell
npm run build
npm test
```

`dist/` es la carpeta para publicar. El build excluye el banco de fotos nuevas que todavia no se usa en las sorpresas. Subir codigo a GitHub no actualiza automaticamente el Site: la publicacion en Sites es un paso separado.

## Dia 8

Despues de completar las cuatro parejas aparece una foto y un secreto. La respuesta escrita `big cola` revela las fotos reales de las Crocs de ambos. Se ignoran mayusculas y espacios repetidos; otras respuestas no desbloquean el regalo.

## Procedencia

Esta entrega parte del codigo sincronizado del Site correcto, version 11, commit `867c8b7c3341387dd0a1780dcc8c0baf7884d803`. Sobre esa base se integro la sorpresa del dia 8 aprobada localmente. La publicacion del Site se hace de forma explicita despues de guardar una version; GitHub sirve como historial adicional y no publica el Site por si solo.

La version 12 ya esta publicada y tambien sincronizada a `main` en GitHub. Para el estado detallado y las decisiones que deben conservarse, consultar `PROJECT_MEMORY.md`.
