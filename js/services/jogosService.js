import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "../config/firebase.js";

export async function listJogos() {
  try {
    return await getDocs(query(collection(db, "jogos"), orderBy("dataHora", "asc")));
  } catch (error) {
    console.warn("Consulta ordenada indisponível; usando consulta sem orderBy.", error);
    return getDocs(collection(db, "jogos"));
  }
}

export function updateJogo(id, data) {
  return updateDoc(doc(db, "jogos", id), data);
}

export function deleteJogo(id) {
  return deleteDoc(doc(db, "jogos", id));
}
