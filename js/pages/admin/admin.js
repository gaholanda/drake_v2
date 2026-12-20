import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { auth, db, deleteApp, firebaseConfig } from "../../config/firebase.js";
import { initAppShell, finishAppShell } from "../../core/app-shell.js";
import { dataHoraMs, formatDataHora } from "../../core/date.js";
import { escapeHtml } from "../../core/dom.js";
import { showGlobalMessage, traduzirErroAuth } from "../../core/notifications.js";
import { lerPlacar, categoriaDoPalpite, calcularPontuacaoPalpite, CATEGORIAS } from "../../features/scoring.js";
import { createAccountController } from "./controllers/accountController.js";
import { createParticipantesController } from "./controllers/participantesController.js";
import { createPagamentosController } from "./controllers/pagamentosController.js";
import { createJogosController } from "./controllers/jogosController.js";
import { createImportacaoController } from "./controllers/importacaoController.js";
import { createPalpitesController } from "./controllers/palpitesController.js";
import { createRankingController } from "./controllers/rankingController.js";
import { createBonusController } from "./controllers/bonusController.js";
import { createExportacaoController } from "./controllers/exportacaoController.js";
    import {
      getAuth,
      onAuthStateChanged,
      signOut,
      createUserWithEmailAndPassword,
      setPersistence,
      inMemoryPersistence,
      EmailAuthProvider,
      linkWithCredential,
      reauthenticateWithCredential,
      updatePassword
    } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
    import {
      doc,
      getDoc,
      setDoc as fsSetDoc,
      collection,
      addDoc as fsAddDoc,
      getDocs,
      query,
      where,
      orderBy,
      updateDoc as fsUpdateDoc,
      deleteDoc as fsDeleteDoc,
      Timestamp
    } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

    // ---------- Ranking pronto (economia de leituras) ----------
    // Toda alteração em jogos, palpites, bônus ou participantes agenda um
    // recálculo do ranking, salvo num único documento "resumo/ranking".
    // Os participantes leem só esse documento, em vez de milhares de palpites.
    const COLECOES_DO_RANKING = ["jogos", "palpites", "bonusPerguntas", "bonusRespostas", "users"];
    function afetaRanking(ref) {
      const caminho = String(ref?.path || "");
      return COLECOES_DO_RANKING.some((c) => caminho === c || caminho.startsWith(c + "/"));
    }
    async function setDoc(ref, ...resto) { const r = await fsSetDoc(ref, ...resto); if (afetaRanking(ref)) rankingController.agendar(); return r; }
    async function addDoc(ref, ...resto) { const r = await fsAddDoc(ref, ...resto); if (afetaRanking(ref)) rankingController.agendar(); return r; }
    async function updateDoc(ref, ...resto) { const r = await fsUpdateDoc(ref, ...resto); if (afetaRanking(ref)) rankingController.agendar(); return r; }
    async function deleteDoc(ref, ...resto) { const r = await fsDeleteDoc(ref, ...resto); if (afetaRanking(ref)) rankingController.agendar(); return r; }

    await initAppShell();

    const userInfo = document.getElementById("userInfo");
    const logoutBtn = document.getElementById("logoutBtn");
    const globalMessage = document.getElementById("globalMessage");

    // ---------- Pontuação ----------
    function badgeCategoria(categoria) {
      const c = CATEGORIAS[categoria] || CATEGORIAS.errou;
      return `<span class="tipo-acerto" style="color:${c.cor}; background:${c.cor}1f;" title="${c.desc}">${c.nome}</span>`;
    }


    const pagamentosController = createPagamentosController({
      db,
      doc,
      collection,
      getDocs,
      setDoc,
      Timestamp,
      showGlobalMessage
    });
    let participantesController;
    const accountController = createAccountController({
      auth,
      updateDoc,
      updatePassword,
      EmailAuthProvider,
      linkWithCredential,
      reauthenticateWithCredential,
      showGlobalMessage,
      traduzirErroAuth,
      loadParticipantes: () => participantesController.load()
    });
    participantesController = createParticipantesController({
      db,
      doc,
      setDoc,
      updateDoc,
      deleteDoc,
      collection,
      getDocs,
      query,
      where,
      Timestamp,
      showGlobalMessage,
      escapeHtml,
      traduzirErroAuth,
      initializeApp,
      firebaseConfig,
      getAuth,
      setPersistence,
      inMemoryPersistence,
      createUserWithEmailAndPassword,
      signOut,
      deleteApp,
      pagamentosController
    });


    let jogosController;
    jogosController = createJogosController({
      db,
      doc,
      collection,
      getDocs,
      query,
      where,
      orderBy,
      updateDoc,
      deleteDoc,
      Timestamp,
      showGlobalMessage,
      escapeHtml,
      lerPlacar,
      calcularPontuacaoPalpite
    });
    const importacaoController = createImportacaoController({
      XLSX,
      addDoc,
      collection,
      doc,
      db,
      Timestamp,
      showGlobalMessage,
      loadJogos: () => jogosController.load()
    });


    let rankingController;
    const palpitesController = createPalpitesController({
      db,
      doc,
      collection,
      getDocs,
      query,
      where,
      updateDoc,
      deleteDoc,
      showGlobalMessage,
      escapeHtml,
      dataHoraMs,
      formatDataHora,
      calcularPontuacaoPalpite
    });
    rankingController = createRankingController({
      db,
      doc,
      collection,
      getDocs,
      getDoc,
      fsSetDoc,
      fsUpdateDoc,
      Timestamp,
      showGlobalMessage,
      calcularPontuacaoPalpite,
      dataHoraMs,
      formatDataHora
    });


    const bonusController = createBonusController({
      db,
      doc,
      collection,
      getDocs,
      query,
      where,
      updateDoc,
      deleteDoc,
      setDoc,
      addDoc,
      Timestamp,
      showGlobalMessage,
      escapeHtml,
      dataHoraMs,
      formatDataHora,
      badgeCategoria,
      CATEGORIAS
    });
    const exportacaoController = createExportacaoController({
      XLSX,
      db,
      doc,
      collection,
      getDocs,
      query,
      where,
      showGlobalMessage,
      dataHoraMs,
      formatDataHora,
      categoriaDoPalpite,
      CATEGORIAS,
      loadPagamentos: () => participantesController.loadPagamentos(),
      getPagamentos: () => participantesController.getPagamentos(),
      pagamentosDisponivel: () => participantesController.pagamentosDisponivel(),
      jaLogou: (data) => participantesController.jaLogou(data)
    });

    // ---------- Auth guard ----------
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        window.location.href = "index.html";
        return;
      }

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists() || userDocSnap.data().role !== "admin") {
        await signOut(auth);
        window.location.href = "index.html";
        return;
      }

      userInfo.textContent = user.email;
      marcarLinkAtivo();
      accountController.initialize(user, userDocRef, userDocSnap.data().nome || "");
      finishAppShell();

      participantesController.load();
      jogosController.load();
      palpitesController.load();
      bonusController.load();
      rankingController.verificar();
    });

        function marcarLinkAtivo() {
      document.querySelectorAll(".main-nav a").forEach((a) => {
        if (location.pathname.endsWith(a.getAttribute("href"))) {
          a.classList.add("active");
        }
      });
    }

    logoutBtn.addEventListener("click", async () => {
      await signOut(auth);
      window.location.href = "index.html";
    });

    // ---------- Tabs ----------
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("panel-" + btn.dataset.tab).classList.add("active");
        if (btn.dataset.tab === "palpites") palpitesController.load();
        if (btn.dataset.tab === "bonus") bonusController.load();
      });
    });

    // ---------- Expiração de sessão por inatividade ----------
    const TEMPO_INATIVIDADE_MS = 60 * 60 * 1000; // 1 hora
    let inatividadeTimer = null;

    function reiniciarTimerInatividade() {
      if (inatividadeTimer) clearTimeout(inatividadeTimer);
      inatividadeTimer = setTimeout(async () => {
        await signOut(auth);
        window.location.href = "index.html?sessaoExpirada=1";
      }, TEMPO_INATIVIDADE_MS);
    }

    ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"].forEach((evt) => {
      document.addEventListener(evt, reiniciarTimerInatividade, { passive: true });
    });

    reiniciarTimerInatividade();
