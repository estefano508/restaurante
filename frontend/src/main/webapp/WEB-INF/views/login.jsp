<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Iniciar sesión | Sazón</title>
    <link rel="icon" type="image/svg+xml" href="${pageContext.request.contextPath}/assets/sazon-mark.svg">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/restaurante.css">
</head>
<body class="auth-page" data-context-path="${pageContext.request.contextPath}">
<main class="auth-card">
    <a class="brand" href="${pageContext.request.contextPath}/login"><img class="brand-mark" src="${pageContext.request.contextPath}/assets/sazon-mark.svg" alt=""> sazón</a>
    <p class="eyebrow">GESTIÓN DEL RESTAURANTE</p>
    <h1>Qué gusto verte.</h1>
    <p class="muted">Ingresa para acceder a tu espacio de trabajo.</p>
    <form id="login-form" class="form-stack">
        <label>Usuario<input name="username" autocomplete="username" required maxlength="50"></label>
        <label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label>
        <p class="form-message" role="alert"></p>
        <button class="button button-primary" type="submit">Entrar al restaurante <span>→</span></button>
    </form>
    <p class="auth-switch">¿Aún no tienes cuenta? <a href="${pageContext.request.contextPath}/registro">Regístrate</a></p>
</main>
<script src="${pageContext.request.contextPath}/assets/app.js" defer></script>
</body>
</html>
