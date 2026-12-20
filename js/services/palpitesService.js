import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "../config/firebase.js";

export function listPalpites() {
  return getDocs(collection(db, "palpites"));
}

export function listPalpitesPorJogo(gameId) {
  return getDocs(query(collection(db, "palpites"), where("gameId", "==", gameId)));
}

export function listPalpitesPorUsuario(userId) {
  return getDocs(query(collection(db, "palpites"), where("userId", "==", userId)));
}

export function updatePalpite(ref, data) {
  return updateDoc(ref, data);
}

export function deletePalpite(ref) {
  return deleteDoc(ref);
}
