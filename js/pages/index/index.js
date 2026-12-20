import { auth, db } from "../../config/firebase.js";
import { initAppShell, finishAppShell } from "../../core/app-shell.js";
    import {
      onAuthStateChanged,
      signInWithEmailAndPassword,
      sendPasswordResetEmail,
      updatePassword,
      signOut
    } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
    import {
      doc,
      getDoc,
      updateDoc
    } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

    await initAppShell();

    const loginCard = document.getElementById("loginCard");
    const trocaSenhaCard = document.getElementById("trocaSenhaCard");
    const loginForm = document.getElementById("loginForm");
    const loginBtn = document.getElementById("loginBtn");
    const messageEl = document.getElementById("message");
    const trocaSenhaForm = document.getElementById("trocaSenhaForm");
    const trocaSenhaBtn = document.getElementById("trocaSenhaBtn");
    const trocaSenhaMessage = document.getElementById("trocaSenhaMessage");

    let pendingUserDocRef = null;
    let pendingRole = null;

    function showMessage(el, text, type) {
      el.textContent = text;
      el.className = type || "";
    }

    function setLoading(btn, isLoading) {
      btn.disabled = isLoading;
    }

    function redirecionar(role) {
      if (role === "admin") {
        window.location.href = "admin.html";
      } else if (role === "participante") {
        window.location.href = "participante.html";
      } else {
        signOut(auth);
        showMessage(messageEl, "Acesso não autorizado. Entre em contato com o administrador.", "error");
        setLoading(loginBtn, false);
      }
    }

    async function handleUser(user) {
      showMessage(messageEl, "Verificando cadastro...", "info");
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
          await signOut(auth);
          showMessage(messageEl, "Acesso não autorizado. Entre em contato com o administrador.", "error");
          setLoading(loginBtn, false);
          return;
        }

        const userData = userDocSnap.data();

        if (userData.precisaTrocarSenha) {
          pendingUserDocRef = userDocRef;
          pendingRole = userData.role;
          loginCard.style.display = "none";
          trocaSenhaCard.style.display = "block";
          finishAppShell();
          return;
        }

        redirecionar(userData.role);
      } catch (err) {
        console.error(err);
        showMessage(messageEl, "Erro ao verificar cadastro: " + err.message, "error");
        setLoading(loginBtn, false);
        finishAppShell();
      }
    }

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setLoading(loginBtn, true);
      showMessage(messageEl, "", "");
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const senha = document.getElementById("loginSenha").value;
      try {
        const result = await signInWithEmailAndPassword(auth, email, senha);
        await handleUser(result.user);
      } catch (err) {
        console.error(err);
        showMessage(messageEl, "Email ou senha incorretos.", "error");
        setLoading(loginBtn, false);
        finishAppShell();
      }
    });

    // ---------- Esqueci minha senha ----------
    const esqueciSenhaBtn = document.getElementById("esqueciSenhaBtn");
    esqueciSenhaBtn.addEventListener("click", async () => {
      const emailInput = document.getElementById("loginEmail");
      const email = emailInput.value.trim().toLowerCase();
      if (!email || !emailInput.checkValidity()) {
        showMessage(messageEl, "Digite seu e-mail no campo acima e clique de novo em \"Esqueci minha senha\".", "error");
        emailInput.focus();
        return;
      }

      esqueciSenhaBtn.disabled = true;
      showMessage(messageEl, "Enviando...", "info");
      try {
        await sendPasswordResetEmail(auth, email);
        showMessage(
          messageEl,
          `Se houver uma conta com ${email}, você vai receber um e-mail com um link para criar uma nova senha. Confira também a caixa de spam.`,
          "success"
        );
      } catch (err) {
        console.error(err);
        if (err?.code === "auth/invalid-email") {
          showMessage(messageEl, "E-mail inválido.", "error");
        } else if (err?.code === "auth/too-many-requests") {
          showMessage(messageEl, "Muitas tentativas. Aguarde alguns minutos e tente de novo.", "error");
        } else {
          // Não revela se o e-mail existe ou não.
          showMessage(
            messageEl,
            `Se houver uma conta com ${email}, você vai receber um e-mail com um link para criar uma nova senha. Confira também a caixa de spam.`,
            "success"
          );
        }
      } finally {
        esqueciSenhaBtn.disabled = false;
      }
    });

    trocaSenhaForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const novaSenha = document.getElementById("novaSenha").value;
      const confirmarSenha = document.getElementById("confirmarSenha").value;

      if (novaSenha.length < 6) {
        showMessage(trocaSenhaMessage, "A senha deve ter pelo menos 6 caracteres.", "error");
        return;
      }
      if (novaSenha !== confirmarSenha) {
        showMessage(trocaSenhaMessage, "As senhas não coincidem.", "error");
        return;
      }

      setLoading(trocaSenhaBtn, true);
      showMessage(trocaSenhaMessage, "Salvando nova senha...", "info");
      try {
        await updatePassword(auth.currentUser, novaSenha);
        await updateDoc(pendingUserDocRef, { precisaTrocarSenha: false });
        redirecionar(pendingRole);
      } catch (err) {
        console.error(err);
        showMessage(trocaSenhaMessage, "Erro ao salvar nova senha: " + err.message, "error");
        setLoading(trocaSenhaBtn, false);
      }
    });

    // Se já existe uma sessão salva no navegador, pula o formulário e entra direto.
    setLoading(loginBtn, true);
    showMessage(messageEl, "Verificando sessão...", "info");
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        await handleUser(user);
      } else {
        // As páginas internas redirecionam para cá com ?sessaoExpirada=1
        // depois de 1h sem atividade.
        const sessaoExpirada = new URLSearchParams(window.location.search).has("sessaoExpirada");
        if (sessaoExpirada) {
          showMessage(messageEl, "Sua sessão expirou por inatividade. Faça login novamente.", "info");
          history.replaceState(null, "", window.location.pathname);
        } else {
          showMessage(messageEl, "", "");
        }
        setLoading(loginBtn, false);
        finishAppShell();
      }
    });
