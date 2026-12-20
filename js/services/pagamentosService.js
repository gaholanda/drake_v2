import {
  collection,
  doc,
  getDocs,
  setDoc,
  Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "../config/firebase.js";

export function listPagamentos() {
  return getDocs(collection(db, "pagamentos"));
}

export function savePagamento(uid, pago) {
  return setDoc(doc(db, "pagamentos", uid), { pago, atualizadoEm: Timestamp.now() });
}
