/**
 * Página de Autenticação (Login e Cadastro)
 */

import {
  handleLogin,
  handleRegister,
  isAuthenticated,
} from "../../service/auth-service.js";

// Se já estiver autenticado, vai direto ao dashboard
if (isAuthenticated()) {
  window.location.replace("../dashboard/index.html");
}

const $ = window.jQuery;

$(function () {
  // jQuery Mask Plugin no campo de telefone (ID 21)
  if ($ && $.fn.mask) {
    $("#reg-phone").mask("(00) 00000-0000");
  }

  // Toggle visibilidade da senha com jQuery (ID 20)
  $("#togglePasswordBtn").on("click", function () {
    const $passwordInput = $("#login-password");
    const $icon = $("#togglePasswordIcon");
    const isPassword = $passwordInput.attr("type") === "password";

    $passwordInput.attr("type", isPassword ? "text" : "password");
    $icon.toggleClass("bi-eye bi-eye-slash");
  });

  // Submissão do formulário de login (ID 11 + ID 12 + POST/GET)
  $("#loginForm").on("submit", function (event) {
    event.preventDefault();
    this.classList.add("was-validated");
    handleLogin(event);
  });

  // Submissão do formulário de cadastro (ID 11 + ID 12 + POST)
  $("#registerForm").on("submit", function (event) {
    event.preventDefault();
    this.classList.add("was-validated");
    handleRegister(event);
  });
});
