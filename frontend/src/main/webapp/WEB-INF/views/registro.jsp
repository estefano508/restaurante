<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Crear cuenta | Sazón</title>
    <link rel="icon" type="image/svg+xml" href="${pageContext.request.contextPath}/assets/sazon-mark.svg">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/restaurante.css">
</head>
<body class="auth-page" data-context-path="${pageContext.request.contextPath}">
<main class="auth-card">
    <a class="brand" href="${pageContext.request.contextPath}/login"><img class="brand-mark" src="${pageContext.request.contextPath}/assets/sazon-mark.svg" alt=""> sazón</a>
    <p class="eyebrow">BIENVENIDO AL EQUIPO</p>
    <h1>Crea tu cuenta.</h1>
    <p class="muted">El registro crea una cuenta de mesero. El acceso de chef lo administra el restaurante.</p>
    <form id="register-form" class="form-stack">
        <label>Nombre completo<input name="nombreCompleto" autocomplete="name" required maxlength="120"></label>
        <label>Correo electrónico<input name="correo" type="email" autocomplete="email" required maxlength="120"></label>
        <label>Cédula ecuatoriana<input name="cedula" type="text" inputmode="numeric" autocomplete="off" required maxlength="10" pattern="[0-9]{10}" title="Ingresa una cédula ecuatoriana válida de 10 dígitos"></label>
        <label>Nombre de usuario<input name="username" autocomplete="username" required maxlength="50"></label>
        <label>Contraseña<input name="password" type="password" autocomplete="new-password" required minlength="8"></label>
        <p class="form-message" role="alert"></p>
        <button class="button button-primary" type="submit">Crear cuenta <span>→</span></button>
    </form>
    <p class="auth-switch">¿Ya tienes una cuenta? <a href="${pageContext.request.contextPath}/login">Inicia sesión</a></p>
</main>
<script src="${pageContext.request.contextPath}/assets/app.js" defer></script>
</body>
</html>
