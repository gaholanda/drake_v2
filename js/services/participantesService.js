import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "../config/firebase.js";

export function listParticipantes() {
  return getDocs(collection(db, "users"));
}

export function saveParticipante(uid, data) {
  return setDoc(doc(db, "users", uid), data);
}

export function updateParticipante(uid, data) {
  return updateDoc(doc(db, "users", uid), data);
}

export function deleteParticipante(uid) {
  return deleteDoc(doc(db, "users", uid));
}
