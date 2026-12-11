<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Clientes | Sazón</title>
    <link rel="icon" type="image/svg+xml" href="${pageContext.request.contextPath}/assets/sazon-mark.svg">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/restaurante.css">
</head>
<body class="dashboard has-sidebar" data-role="CHEF" data-context-path="${pageContext.request.contextPath}">
<header class="topbar">
    <div class="topbar-start">
        <button class="menu-toggle" type="button" aria-label="Abrir menú" aria-controls="app-sidebar" aria-expanded="false"><span></span><span></span><span></span></button>
        <a class="brand" href="${pageContext.request.contextPath}/chef"><img class="brand-mark" src="${pageContext.request.contextPath}/assets/sazon-mark.svg" alt=""> sazón</a>
    </div>
    <div class="topbar-end">
        <span class="role-pill">Administración · Clientes</span>
        <button class="button button-quiet" data-logout>Cerrar sesión</button>
    </div>
</header>
<button class="sidebar-backdrop" type="button" tabindex="-1" aria-label="Cerrar menú"></button>
<aside class="app-sidebar" id="app-sidebar" aria-label="Navegación principal">
    <p class="sidebar-label">ADMINISTRACIÓN</p>
    <a class="sidebar-link" href="${pageContext.request.contextPath}/chef"><span>✦</span> Carta y platos</a>
    <a class="sidebar-link active" href="${pageContext.request.contextPath}/clientes"><span>◎</span> Clientes</a>
    <div class="sidebar-divider"></div>
    <a class="sidebar-link" href="#importacion" data-menu-link><span>↑</span> Importar CSV</a>
    <a class="sidebar-link" href="#clientes-lista" data-menu-link><span>☷</span> Directorio</a>
    <div class="sidebar-divider"></div>
    <button class="sidebar-link sidebar-logout" type="button" data-logout><span>↗</span> Cerrar sesión</button>
</aside>
<main class="workspace">
    <section class="page-heading">
        <div>
            <p class="eyebrow">GESTIÓN DE CLIENTES</p>
            <h1>Una buena experiencia empieza por conocerlos.</h1>
            <p class="muted">Importa contactos desde CSV y revisa los registros del restaurante.</p>
        </div>
        <div class="heading-mark" aria-hidden="true">♧</div>
    </section>
    <section class="panel editor-panel" id="importacion">
        <div class="panel-heading">
            <div><p class="eyebrow">IMPORTACIÓN CSV · REST / VERIFICACIÓN SOAP</p><h2>Importar archivo CSV</h2></div>
            <span class="panel-icon" aria-hidden="true">↑</span>
        </div>
        <p class="muted">Solo se guardan cédula, nombre completo y correo. Las demás columnas se ignoran. Cada fila inválida o duplicada se omite y aparece en el reporte. Los clientes importados también quedan disponibles para verificar las operaciones SOAP.</p>
        <form id="cliente-import-form" class="dish-form">
            <label>Archivo CSV<input name="archivo" type="file" accept=".csv,text/csv" required></label>
            <div class="form-actions">
                <button class="button button-primary" type="submit">Importar clientes <span>→</span></button>
                <a class="button button-quiet" href="${pageContext.request.contextPath}/assets/plantilla-clientes.csv" download>Descargar plantilla</a>
                <button class="button button-quiet" id="soap-check" type="button">Verificar SOAP</button>
            </div>
            <p id="import-message" class="form-message" role="status" aria-live="polite"></p>
        </form>
        <div id="import-progress" class="import-progress hidden" aria-live="polite">
            <div class="progress-heading"><strong id="progress-stage">Esperando inicio…</strong><span id="progress-time">0:00</span></div>
            <progress id="progress-bar" max="100" value="0">0%</progress>
            <div class="progress-details"><span id="progress-count">0 / 0 filas</span><span id="progress-summary">0 importados · 0 omitidos</span></div>
            <ol class="progress-steps">
                <li data-progress-step="RECIBIDO">Archivo recibido</li>
                <li data-progress-step="VALIDANDO">Validando CSV y contando filas</li>
                <li data-progress-step="IMPORTANDO">Validando datos y guardando</li>
                <li data-progress-step="COMPLETADO">Proceso completado</li>
            </ol>
        </div>
        <ul id="import-issues" class="import-issues" aria-live="polite"></ul>
    </section>
    <section class="menu-section" id="clientes-lista">
        <div class="section-title">
            <div><p class="eyebrow">BASE DE CLIENTES</p><h2>Clientes registrados</h2></div>
            <span id="client-count" class="count-pill">Cargando…</span>
        </div>
        <div id="clientes" class="dish-grid" aria-live="polite"></div>
        <p id="client-list-message" class="form-message" role="status"></p>
    </section>
</main>
<script src="${pageContext.request.contextPath}/assets/app.js" defer></script>
<script src="${pageContext.request.contextPath}/assets/clientes.js" defer></script>
</body>
</html>
