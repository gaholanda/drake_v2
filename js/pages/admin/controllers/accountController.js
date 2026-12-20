export function createAccountController(ctx) {
  // ---------- Meus dados (admin) ----------
      let currentUserDocRef = null;
      const formMeuNome = document.getElementById("formMeuNome");
      const meuNomeInput = document.getElementById("meuNome");

      formMeuNome.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nome = meuNomeInput.value.trim();

        if (!nome) {
          ctx.showGlobalMessage("Preencha o nome.", "error");
          return;
        }

        const submitBtn = formMeuNome.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        try {
          await ctx.updateDoc(currentUserDocRef, { nome });
          ctx.showGlobalMessage("Nome salvo com sucesso.", "success");
          ctx.loadParticipantes();
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao salvar nome: " + err.message, "error");
        } finally {
          submitBtn.disabled = false;
        }
      });

      // ---------- Minha senha (admin) ----------
      const minhaSenhaCard = document.getElementById("minhaSenhaCard");
      const minhaSenhaInfo = document.getElementById("minhaSenhaInfo");
      const formMinhaSenha = document.getElementById("formMinhaSenha");
      const trocarSenhaCard = document.getElementById("trocarSenhaCard");
      const formTrocarSenha = document.getElementById("formTrocarSenha");

      function atualizarPainelMinhaSenha(user) {
        const temSenha = user.providerData.some((p) => p.providerId === "password");
        // Só mostra o painel de "primeira senha" enquanto a conta ainda não tem
        // senha cadastrada. Depois disso, quem cuida de trocar a senha é o
        // painel "Trocar senha" abaixo.
        minhaSenhaCard.style.display = temSenha ? "none" : "block";
        trocarSenhaCard.style.display = temSenha ? "block" : "none";
        minhaSenhaInfo.textContent = "Sua conta ainda não tem senha cadastrada. Defina uma para poder entrar com email e senha.";
      }

      formMinhaSenha.addEventListener("submit", async (e) => {
        e.preventDefault();
        const novaSenha = document.getElementById("minhaSenhaNova").value;

        if (novaSenha.length < 6) {
          ctx.showGlobalMessage("A senha deve ter pelo menos 6 caracteres.", "error");
          return;
        }

        const submitBtn = formMinhaSenha.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        try {
          const temSenha = ctx.auth.currentUser.providerData.some((p) => p.providerId === "password");
          if (temSenha) {
            await ctx.updatePassword(ctx.auth.currentUser, novaSenha);
          } else {
            const credential = ctx.EmailAuthProvider.credential(ctx.auth.currentUser.email, novaSenha);
            await ctx.linkWithCredential(ctx.auth.currentUser, credential);
          }
          formMinhaSenha.reset();
          ctx.showGlobalMessage("Senha salva com sucesso.", "success");
          atualizarPainelMinhaSenha(ctx.auth.currentUser);
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao salvar senha: " + ctx.traduzirErroAuth(err), "error");
        } finally {
          submitBtn.disabled = false;
        }
      });

      formTrocarSenha.addEventListener("submit", async (e) => {
        e.preventDefault();
        const senhaAtual = document.getElementById("senhaAtual").value;
        const novaSenha = document.getElementById("senhaNovaTroca").value;
        const confirmarNovaSenha = document.getElementById("senhaNovaTrocaConfirmar").value;

        if (novaSenha.length < 6) {
          ctx.showGlobalMessage("A nova senha deve ter pelo menos 6 caracteres.", "error");
          return;
        }
        if (novaSenha !== confirmarNovaSenha) {
          ctx.showGlobalMessage("As senhas não coincidem.", "error");
          return;
        }

        const submitBtn = formTrocarSenha.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        try {
          const credential = ctx.EmailAuthProvider.credential(ctx.auth.currentUser.email, senhaAtual);
          await ctx.reauthenticateWithCredential(ctx.auth.currentUser, credential);
          await ctx.updatePassword(ctx.auth.currentUser, novaSenha);
          formTrocarSenha.reset();
          ctx.showGlobalMessage("Senha alterada com sucesso.", "success");
        } catch (err) {
          console.error(err);
          if (err?.code === "auth/invalid-credential" || err?.code === "auth/wrong-password") {
            ctx.showGlobalMessage("Senha atual incorreta.", "error");
          } else {
            ctx.showGlobalMessage("Erro ao trocar senha: " + ctx.traduzirErroAuth(err), "error");
          }
        } finally {
          submitBtn.disabled = false;
        }
      });


  function initialize(user, userDocRef, nome) {
    currentUserDocRef = userDocRef;
    meuNomeInput.value = nome;
    atualizarPainelMinhaSenha(user);
  }

  return { initialize };
}
