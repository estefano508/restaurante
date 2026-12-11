<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Menú del servicio | Sazón</title>
    <link rel="icon" type="image/svg+xml" href="${pageContext.request.contextPath}/assets/sazon-mark.svg">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/restaurante.css">
</head>
<body class="dashboard has-sidebar" data-role="MESERO" data-context-path="${pageContext.request.contextPath}">
<header class="topbar">
    <div class="topbar-start">
        <button class="menu-toggle" type="button" aria-label="Abrir menú" aria-controls="app-sidebar" aria-expanded="false"><span></span><span></span><span></span></button>
        <a class="brand" href="${pageContext.request.contextPath}/mesero"><img class="brand-mark" src="${pageContext.request.contextPath}/assets/sazon-mark.svg" alt=""> sazón</a>
    </div>
    <div class="topbar-end"><span class="role-pill">Mesero · Servicio</span><button class="button button-quiet" data-logout>Cerrar sesión</button></div>
</header>
<button class="sidebar-backdrop" type="button" tabindex="-1" aria-label="Cerrar menú"></button>
<aside class="app-sidebar" id="app-sidebar" aria-label="Navegación principal">
    <p class="sidebar-label">SERVICIO</p>
    <a class="sidebar-link active" href="#carta-platos" data-menu-link><span>✦</span> Carta disponible</a>
    <div class="sidebar-divider"></div>
    <button class="sidebar-link sidebar-logout" type="button" data-logout><span>↗</span> Cerrar sesión</button>
</aside>
<main class="workspace">
    <section class="page-heading">
        <div><p class="eyebrow">MENÚ DEL RESTAURANTE</p><h1>Una carta para compartir.</h1><p class="muted">Consulta los platos y mantén su información actualizada.</p></div>
        <div class="heading-mark" aria-hidden="true">✳</div>
    </section>
    <section class="menu-section" id="carta-platos">
        <div class="section-title"><div><p class="eyebrow">HOY EN LA CARTA</p><h2>Platos disponibles</h2></div><span id="dish-count" class="count-pill">0 platos</span></div>
        <div id="platos" class="dish-grid" aria-live="polite"></div>
        <p id="menu-message" class="form-message" role="status"></p>
    </section>
    <section id="edit-dialog" class="panel editor-panel hidden" aria-labelledby="edit-title">
        <div class="panel-heading"><div><p class="eyebrow">ACTUALIZA LA CARTA</p><h2 id="edit-title">Editar plato</h2></div><button class="button button-quiet" id="close-edit" type="button">Cerrar</button></div>
        <form id="plato-form" class="dish-form">
            <label>Nombre<input name="nombre" required maxlength="100"></label>
            <label>Categoría<input name="categoria" required maxlength="60"></label>
            <label>Preparación (min)<input name="tiempoPreparacionMin" type="number" min="1" step="1" required></label>
            <label>Precio<input name="precio" type="number" min="0.01" step="0.01" required></label>
            <label>Fecha de creación<input name="fechaCreacion" type="date" required></label>
            <label class="check-label"><input name="disponible" type="checkbox"> Disponible</label>
            <p class="form-message" role="alert"></p>
            <div class="form-actions"><button class="button button-primary" type="submit">Guardar cambios <span>→</span></button></div>
        </form>
    </section>
</main>
<script src="${pageContext.request.contextPath}/assets/app.js" defer></script>
</body>
</html>
