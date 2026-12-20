export function createParticipantesController(ctx) {
      const formParticipante = document.getElementById("formParticipante");
      const listaParticipantes = document.getElementById("listaParticipantes");
      const participantesEmptyMsg = document.getElementById("participantesEmptyMsg");

      async function loadParticipantes() {
        const usersRef = ctx.collection(ctx.db, "users");
        const [snapshot] = await Promise.all([ctx.getDocs(usersRef), ctx.pagamentosController.load()]);
        ctx.pagamentosController.setTotal(snapshot.size);
        ctx.pagamentosController.atualizarContagem();

        listaParticipantes.innerHTML = "";
        participantesEmptyMsg.style.display = snapshot.empty ? "block" : "none";

        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const tr = data.role === "admin"
            ? criarLinhaParticipanteAdmin(docSnap.id, data)
            : criarLinhaParticipante(docSnap.id, data, false);
          listaParticipantes.appendChild(tr);
        });
      }

      // "Aguardando 1º login" enquanto a pessoa não entrou e trocou a senha provisória.
      // Cadastros feitos direto no Firebase (sem esse campo) contam como "Já logou".
      function jaLogou(data) {
        return data.precisaTrocarSenha !== true;
      }

      function statusLoginHtml(data) {
        return jaLogou(data)
          ? '<span class="badge ok">Já logou</span>'
          : '<span class="badge pending">Aguardando 1º login</span>';
      }

      function criarLinhaParticipanteAdmin(docId, data) {
        const tr = document.createElement("tr");
        const statusBadge = statusLoginHtml(data);

        tr.innerHTML = `
          <td>${ctx.escapeHtml(data.nome)}</td>
          <td>${ctx.escapeHtml(data.email)}</td>
          <td>${statusBadge}</td>
          <td class="pago-cel"></td>
          <td><span class="badge admin">Administrador</span></td>
        `;
        tr.querySelector(".pago-cel").appendChild(ctx.pagamentosController.criarControle(docId));

        return tr;
      }

      function criarLinhaParticipante(docId, data, editing) {
        const tr = document.createElement("tr");
        const statusBadge = statusLoginHtml(data);

        if (!editing) {
          tr.innerHTML = `
            <td>${ctx.escapeHtml(data.nome)}</td>
            <td>${ctx.escapeHtml(data.email)}</td>
            <td>${statusBadge}</td>
          <td class="pago-cel"></td>
            <td>
              <button type="button" class="edit-participante-btn">Editar</button>
              <button type="button" class="delete-participante-btn">Excluir</button>
            </td>
          `;

          tr.querySelector(".pago-cel").appendChild(ctx.pagamentosController.criarControle(docId));

          tr.querySelector(".edit-participante-btn").addEventListener("click", () => {
            tr.replaceWith(criarLinhaParticipante(docId, data, true));
          });

          const deleteBtn = tr.querySelector(".delete-participante-btn");
          deleteBtn.addEventListener("click", async () => {
            const confirmado = confirm(
              `Excluir o participante ${data.nome}? Todos os palpites dele também serão excluídos. Essa ação não pode ser desfeita.\n\n` +
              `Atenção: o login (${data.email}) continua existindo no Firebase. Para usar esse e-mail de novo, ` +
              `apague-o também em Firebase → Authentication → Usuários.`
            );
            if (!confirmado) return;

            deleteBtn.disabled = true;
            try {
              const palpitesRef = ctx.collection(ctx.db, "palpites");
              const palpitesQuery = ctx.query(palpitesRef, ctx.where("userId", "==", docId));
              const palpitesSnap = await ctx.getDocs(palpitesQuery);
              await Promise.all(palpitesSnap.docs.map((p) => ctx.deleteDoc(p.ref)));

              try {
                const respostasSnap = await ctx.getDocs(ctx.query(ctx.collection(ctx.db, "bonusRespostas"), ctx.where("userId", "==", docId)));
                await Promise.all(respostasSnap.docs.map((r) => ctx.deleteDoc(r.ref)));
                await ctx.deleteDoc(ctx.doc(ctx.db, "pagamentos", docId));
                await ctx.deleteDoc(ctx.doc(ctx.db, "perfis", docId));
              } catch (err) {
                console.warn("Não foi possível limpar bônus/pagamento:", err);
              }

              await ctx.deleteDoc(ctx.doc(ctx.db, "users", docId));
              ctx.showGlobalMessage(
                `Participante e palpites excluídos. Lembre-se de apagar o login ${data.email} em Firebase → Authentication → Usuários se quiser reutilizar o e-mail.`,
                "success"
              );
              loadParticipantes();
            } catch (err) {
              console.error(err);
              ctx.showGlobalMessage("Erro ao excluir participante: " + ctx.traduzirErroAuth(err), "error");
              deleteBtn.disabled = false;
            }
          });

          return tr;
        }

        tr.innerHTML = `
          <td><input type="text" class="edit-input" data-campo="nome" value="${ctx.escapeHtml(data.nome)}"></td>
          <td title="O e-mail é o login e só pode ser alterado no Firebase (Authentication).">${ctx.escapeHtml(data.email)}</td>
          <td>${statusBadge}</td>
          <td class="pago-cel"></td>
          <td>
            <button type="button" class="save-edit-btn">Salvar</button>
            <button type="button" class="cancel-edit-btn">Cancelar</button>
          </td>
        `;

        tr.querySelector(".pago-cel").appendChild(ctx.pagamentosController.criarControle(docId));
        const inputNome = tr.querySelector('[data-campo="nome"]');
        const saveBtn = tr.querySelector(".save-edit-btn");
        const cancelBtn = tr.querySelector(".cancel-edit-btn");

        cancelBtn.addEventListener("click", () => {
          tr.replaceWith(criarLinhaParticipante(docId, data, false));
        });

        saveBtn.addEventListener("click", async () => {
          const nome = inputNome.value.trim();

          if (!nome) {
            ctx.showGlobalMessage("Preencha o nome.", "error");
            return;
          }

          saveBtn.disabled = true;
          try {
            // Só o nome é editável: mudar o e-mail aqui não mudaria o login.
            await ctx.updateDoc(ctx.doc(ctx.db, "users", docId), { nome });
            ctx.showGlobalMessage("Participante atualizado com sucesso.", "success");
            loadParticipantes();
          } catch (err) {
            console.error(err);
            ctx.showGlobalMessage("Erro ao atualizar participante: " + err.message, "error");
            saveBtn.disabled = false;
          }
        });

        return tr;
      }

      // Cria a conta no Firebase Auth usando um app secundário (em memória, sem
      // persistência), para não derrubar a sessão do admin que está logado no app principal.
      async function criarContaParticipante(email, senha) {
        const secondaryApp = ctx.initializeApp(ctx.firebaseConfig, "secundario-" + Date.now());
        const secondaryAuth = ctx.getAuth(secondaryApp);
        try {
          await ctx.setPersistence(secondaryAuth, ctx.inMemoryPersistence);
          const cred = await ctx.createUserWithEmailAndPassword(secondaryAuth, email, senha);
          const uid = cred.user.uid;
          await ctx.signOut(secondaryAuth);
          return uid;
        } finally {
          await ctx.deleteApp(secondaryApp);
        }
      }

      formParticipante.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nome = document.getElementById("participanteNome").value.trim();
        const email = document.getElementById("participanteEmail").value.trim().toLowerCase();
        const senha = document.getElementById("participanteSenha").value;

        if (!nome || !email || !senha) return;
        if (senha.length < 6) {
          ctx.showGlobalMessage("A senha provisória deve ter pelo menos 6 caracteres.", "error");
          return;
        }

        const submitBtn = formParticipante.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        try {
          const novoUid = await criarContaParticipante(email, senha);
          await ctx.setDoc(ctx.doc(ctx.db, "users", novoUid), {
            nome,
            email,
            role: "participante",
            uid: novoUid,
            precisaTrocarSenha: true
          });
          formParticipante.reset();
          ctx.showGlobalMessage(`Participante cadastrado. Senha provisória: ${senha} (informe ao participante).`, "success");
          loadParticipantes();
        } catch (err) {
          console.error(err);
          if (err?.code === "auth/email-already-in-use") {
            ctx.showGlobalMessage(
              `Já existe um login com o e-mail ${email}. Se esse participante foi excluído antes, apague o login em ` +
              `Firebase → Authentication → Usuários e cadastre de novo.`,
              "error"
            );
          } else {
            ctx.showGlobalMessage("Erro ao cadastrar participante: " + ctx.traduzirErroAuth(err), "error");
          }
        } finally {
          submitBtn.disabled = false;
        }
      });

      

  return {
    load: loadParticipantes,
    loadPagamentos: () => ctx.pagamentosController.load(),
    getPagamentos: () => ctx.pagamentosController.getPagamentos(),
    pagamentosDisponivel: () => ctx.pagamentosController.isDisponivel(),
    jaLogou
  };
}
