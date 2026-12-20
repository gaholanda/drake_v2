import {
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "../config/firebase.js";

export function getRankingSummary() {
  return getDoc(doc(db, "resumo", "ranking"));
}

export function saveRankingSummary(data) {
  return setDoc(doc(db, "resumo", "ranking"), data);
}
