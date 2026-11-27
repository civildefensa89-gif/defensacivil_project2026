# 09 · SEO — ¿Cómo nos encuentran en Google?

SIG-DC es un sistema de uso interno con login, por lo que **casi toda la web no debe aparecer en Google**. Solo las páginas públicas (inicio y envío de alertas) se optimizan.

## 1. Páginas y metadatos

| Página | Ruta | Indexar | Título (máx. 60 caracteres) | Descripción (máx. 155 caracteres) |
|---|---|---|---|---|
| Inicio público | `/inicio` | Sí | SIG-DC · Defensa Civil Tinogasta | Enviá una alerta de emergencia a Defensa Civil de Tinogasta y consultá el estado de tu pedido. |
| Enviar alerta | `/alerta` | Sí | Enviar alerta de emergencia · Defensa Civil Tinogasta | Informá una emergencia en el Departamento Tinogasta: tipo, ubicación y datos de contacto. |
| Consultar estado | `/seguimiento` | **No** | Consultar estado de tu alerta | Ingresá tu código para ver el estado de tu pedido. |
| Login y administración | `/login`, `/admin/*`, `/actas/*`, `/solicitudes/*` | **No** | — | — |

> Importante: la página no reemplaza al 911. Debe decirlo de forma visible.

## 2. Palabras clave

| Tipo | Palabras |
|---|---|
| Principales | Defensa Civil Tinogasta, alerta de emergencia Tinogasta, reportar emergencia Tinogasta |
| Secundarias | emergencias Catamarca, árbol caído Tinogasta, accidente vial Tinogasta, ayuda en emergencias |

## 3. Texto alternativo de imágenes

| Imagen | Texto alternativo |
|---|---|
| Logo principal | `Logo de SIG-DC, Sistema de Intervenciones y Gestión de Defensa Civil` |
| Ícono de alerta | `Botón para enviar una alerta de emergencia` |
| Mapa de ubicación | `Mapa con la ubicación indicada para la emergencia` |
| Imágenes decorativas | Atributo `alt=""` (vacío) |

## 4. Implementación técnica

```html
<!-- Páginas que NO deben indexarse -->
<meta name="robots" content="noindex, nofollow" />

<!-- Página pública -->
<title>SIG-DC · Defensa Civil Tinogasta</title>
<meta name="description" content="Enviá una alerta de emergencia a Defensa Civil de Tinogasta y consultá el estado de tu pedido." />
<meta property="og:title" content="SIG-DC · Defensa Civil Tinogasta" />
<meta property="og:locale" content="es_AR" />
```

```text
# robots.txt
User-agent: *
Allow: /inicio
Allow: /alerta
Disallow: /login
Disallow: /admin
Disallow: /actas
Disallow: /solicitudes
Disallow: /seguimiento
Sitemap: https://[DOMINIO]/sitemap.xml
```

## 5. Buenas prácticas

- Un solo `<h1>` por página y títulos en orden jerárquico.
- Página liviana: carga rápida en conexiones móviles débiles.
- Idioma declarado: `<html lang="es-AR">`.
- URLs cortas y en minúsculas.

## 6. Pendientes

- [ ] Definir el dominio y reemplazar `[DOMINIO]`.
- [ ] Confirmar con la Dirección qué páginas públicas se publican.
- [ ] Verificar los metadatos con las herramientas del navegador.
