<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Menú de cocina | Sazón</title>
    <link rel="icon" type="image/svg+xml" href="${pageContext.request.contextPath}/assets/sazon-mark.svg">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/restaurante.css">
</head>
<body class="dashboard has-sidebar" data-role="CHEF" data-context-path="${pageContext.request.contextPath}">
<header class="topbar">
    <div class="topbar-start">
        <button class="menu-toggle" type="button" aria-label="Abrir menú" aria-controls="app-sidebar" aria-expanded="false"><span></span><span></span><span></span></button>
        <a class="brand" href="${pageContext.request.contextPath}/chef"><img class="brand-mark" src="${pageContext.request.contextPath}/assets/sazon-mark.svg" alt=""> sazón</a>
    </div>
    <div class="topbar-end"><span class="role-pill">Chef · Gestión completa</span><button class="button button-quiet" data-logout>Cerrar sesión</button></div>
</header>
<button class="sidebar-backdrop" type="button" tabindex="-1" aria-label="Cerrar menú"></button>
<aside class="app-sidebar" id="app-sidebar" aria-label="Navegación principal">
    <p class="sidebar-label">ADMINISTRACIÓN</p>
    <a class="sidebar-link active" href="#carta" data-menu-link><span>✦</span> Carta y platos</a>
    <a class="sidebar-link" href="#equipo" data-menu-link><span>♧</span> Equipo</a>
    <a class="sidebar-link" href="${pageContext.request.contextPath}/clientes"><span>◎</span> Clientes</a>
    <div class="sidebar-divider"></div>
    <button class="sidebar-link sidebar-logout" type="button" data-logout><span>↗</span> Cerrar sesión</button>
</aside>
<main class="workspace">
    <section class="page-heading">
        <div><p class="eyebrow">MENÚ DEL RESTAURANTE</p><h1>Platos de la casa</h1><p class="muted">Crea, actualiza y organiza tu carta.</p></div>
        <div class="heading-mark" aria-hidden="true">✳</div>
    </section>
    <section class="panel editor-panel" id="carta">
        <div class="panel-heading"><div><p class="eyebrow">GESTIONA LA CARTA</p><h2 id="form-title">Añadir un plato</h2></div><span class="panel-icon">✦</span></div>
        <form id="plato-form" class="dish-form">
            <label>Nombre<input name="nombre" required maxlength="100" placeholder="Ej. Risotto de hongos"></label>
            <label>Categoría<input name="categoria" required maxlength="60" placeholder="Ej. Plato fuerte"></label>
            <label>Preparación (min)<input name="tiempoPreparacionMin" type="number" min="1" step="1" required></label>
            <label>Precio<input name="precio" type="number" min="0.01" step="0.01" required></label>
            <label>Fecha de creación<input name="fechaCreacion" type="date" required></label>
            <label class="check-label"><input name="disponible" type="checkbox" checked> Disponible</label>
            <p class="form-message" role="alert"></p>
            <div class="form-actions"><button class="button button-primary" type="submit" id="save-plato">Guardar plato <span>→</span></button><button class="button button-quiet hidden" type="button" id="cancel-edit">Cancelar</button></div>
        </form>
    </section>
    <section class="panel editor-panel" id="equipo">
        <div class="panel-heading"><div><p class="eyebrow">GESTIONA EL EQUIPO</p><h2>Agregar usuario</h2></div><span class="panel-icon">＋</span></div>
        <p class="muted">La nueva cuenta tendrá el rol de mesero.</p>
        <form id="user-form" class="dish-form">
            <label>Nombre completo<input name="nombreCompleto" autocomplete="name" required maxlength="120"></label>
            <label>Correo electrónico<input name="correo" type="email" autocomplete="email" required maxlength="120"></label>
            <label>Cédula ecuatoriana<input name="cedula" type="text" inputmode="numeric" autocomplete="off" required maxlength="10" pattern="[0-9]{10}" title="Ingresa una cédula ecuatoriana válida de 10 dígitos"></label>
            <label>Nombre de usuario<input name="username" autocomplete="username" required maxlength="50"></label>
            <label>Contraseña<input name="password" type="password" autocomplete="new-password" required minlength="8" maxlength="255"></label>
            <p class="form-message" role="alert"></p>
            <div class="form-actions"><button class="button button-primary" type="submit">Agregar usuario <span>→</span></button></div>
        </form>
    </section>
    <section class="menu-section" id="carta-platos">
        <div class="section-title"><div><p class="eyebrow">HOY EN LA CARTA</p><h2>Platos registrados</h2></div><span id="dish-count" class="count-pill">0 platos</span></div>
        <div id="platos" class="dish-grid" aria-live="polite"></div>
        <p id="menu-message" class="form-message" role="status"></p>
    </section>
</main>
<script src="${pageContext.request.contextPath}/assets/app.js" defer></script>
</body>
</html>
