const EXEMPLE_A = [
  [4, -1, 1],
  [-1, 4, -1],
  [1, -1, 4]
];
const EXEMPLE_B = [7, 2, 5];

function bornerTaille(val) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return 3;
  return Math.max(2, Math.min(1000, n));
}

function syncTailleB() {
  const n = bornerTaille(document.getElementById("tailleA").value);
  document.getElementById("tailleA").value = n;
  document.getElementById("tailleB").value = n;
  majLabelsDimensions(n);
}

function syncTailleA() {
  const n = bornerTaille(document.getElementById("tailleB").value);
  document.getElementById("tailleB").value = n;
  document.getElementById("tailleA").value = n;
  majLabelsDimensions(n);
}

function majLabelsDimensions(n) {
  document.getElementById("dimA").textContent = `Dimension : ${n} × ${n}`;
  document.getElementById("titreGrille").textContent = `Matrice A (${n}×${n}) | Vecteur B (taille ${n})`;
}

function creerGrille(zeros = false) {
  const n = bornerTaille(document.getElementById("tailleA").value);
  document.getElementById("tailleA").value = n;
  document.getElementById("tailleB").value = n;
  majLabelsDimensions(n);

  const zone = document.getElementById("grille");
  zone.innerHTML = "";

  for (let i = 0; i < n; i++) {
    const ligne = document.createElement("div");
    ligne.className = "ligne-sys";

    for (let j = 0; j < n; j++) {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.id = `a_${i}_${j}`;
      inp.placeholder = `a${i + 1}${j + 1}`;
      if (zeros) {
        inp.value = "0";
      } else if (n === 3) {
        inp.value = EXEMPLE_A[i][j];
      } else {
        inp.value = i === j ? "4" : "0";
      }
      ligne.appendChild(inp);
    }

    const barre = document.createElement("span");
    barre.className = "barre";
    barre.textContent = "|";
    ligne.appendChild(barre);

    const inpB = document.createElement("input");
    inpB.type = "text";
    inpB.id = `b_${i}`;
    inpB.placeholder = `b${i + 1}`;
    if (zeros) {
      inpB.value = "0";
    } else {
      inpB.value = n === 3 ? EXEMPLE_B[i] : "1";
    }
    ligne.appendChild(inpB);

    zone.appendChild(ligne);
  }
}

function remplirZeros() {
  creerGrille(true);
}

function lireSysteme() {
  const nA = bornerTaille(document.getElementById("tailleA").value);
  const nB = bornerTaille(document.getElementById("tailleB").value);
  if (nA !== nB) {
    throw new Error(`Dimensions incompatibles : A est ${nA}×${nA} mais B est de taille ${nB}.`);
  }

  const n = nA;
  const A = [];
  const B = [];

  for (let i = 0; i < n; i++) {
    const ligne = [];
    for (let j = 0; j < n; j++) {
      const el = document.getElementById(`a_${i}_${j}`);
      if (!el) throw new Error("Cliquez d'abord sur « Créer / Mettre à jour la grille ».");
      const val = parseFloat(el.value.replace(",", "."));
      if (Number.isNaN(val)) throw new Error(`Valeur invalide en A(${i + 1},${j + 1})`);
      ligne.push(val);
    }
    A.push(ligne);

    const elB = document.getElementById(`b_${i}`);
    if (!elB) throw new Error("Cliquez d'abord sur « Créer / Mettre à jour la grille ».");
    const valB = parseFloat(elB.value.replace(",", "."));
    if (Number.isNaN(valB)) throw new Error(`Valeur invalide en B(${i + 1})`);
    B.push(valB);
  }
  return { n, A, B };
}

function lireNbIter() {
  const kMax = parseInt(document.getElementById("nbIter").value, 10);
  if (Number.isNaN(kMax) || kMax < 1) {
    throw new Error("Le nombre d’itérations doit être un entier supérieur ou égal à 1.");
  }
  return kMax;
}

function det(M) {
  const n = M.length;
  if (n === 1) return M[0][0];
  if (n === 2) return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  let s = 0;
  for (let j = 0; j < n; j++) {
    const sous = M.slice(1).map(r => r.filter((_, c) => c !== j));
    s += (j % 2 === 0 ? 1 : -1) * M[0][j] * det(sous);
  }
  return s;
}

function mineursPrincipaux(A) {
  return A.map((_, k) => det(A.slice(0, k + 1).map(r => r.slice(0, k + 1))));
}

function fmtMat(M) {
  return M.map(r => "[ " + r.map(v => v.toFixed(4)).join(" ") + " ]").join("\n");
}

function fmtVec(v) {
  return "[ " + v.map(x => x.toFixed(4)).join(", ") + " ]";
}

function descente(L, b) {
  const n = b.length, y = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < i; j++) s += L[i][j] * y[j];
    y[i] = (b[i] - s) / L[i][i];
  }
  return y;
}

function remontee(U, y) {
  const n = y.length, x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = 0;
    for (let j = i + 1; j < n; j++) s += U[i][j] * x[j];
    x[i] = (y[i] - s) / U[i][i];
  }
  return x;
}

function mulMatVec(M, v) {
  return M.map(r => r.reduce((s, val, j) => s + val * v[j], 0));
}

function mulMat(A, B) {
  const n = A.length;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      A[i].reduce((s, val, k) => s + val * B[k][j], 0)
    )
  );
}

function invMat(M) {
  const n = M.length;
  const aug = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
  for (let i = 0; i < n; i++) {
    const piv = aug[i][i];
    if (Math.abs(piv) < 1e-12) throw new Error("Matrice non inversible.");
    for (let j = 0; j < 2 * n; j++) aug[i][j] /= piv;
    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const f = aug[k][i];
        for (let j = 0; j < 2 * n; j++) aug[k][j] -= f * aug[i][j];
      }
    }
  }
  return aug.map(r => r.slice(n));
}

function rayonSpectral(M) {
  const n = M.length;
  let v = Array(n).fill(1), rho = 0;
  for (let k = 0; k < 200; k++) {
    const w = mulMatVec(M, v);
    const norm = Math.hypot(...w);
    if (norm < 1e-12) return 0;
    rho = norm;
    v = w.map(x => x / norm);
  }
  return rho;
}

function calcLU() {
  const out = document.getElementById("res");
  try {
    const { n, A, B } = lireSysteme();
    const m = mineursPrincipaux(A);
    let txt = "Mineurs principaux : " + m.map((d, i) => `Δ${i + 1}=${d.toFixed(4)}`).join(", ") + "\n";
    if (m.slice(0, -1).some(d => Math.abs(d) < 1e-12)) {
      out.textContent = txt + "Décomposition LU impossible (mineur principal nul).";
      return;
    }

    const L = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
    const U = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i; j < n; j++) {
        let s = 0;
        for (let k = 0; k < i; k++) s += L[i][k] * U[k][j];
        U[i][j] = A[i][j] - s;
      }
      for (let j = i + 1; j < n; j++) {
        let s = 0;
        for (let k = 0; k < i; k++) s += L[j][k] * U[k][i];
        L[j][i] = (A[j][i] - s) / U[i][i];
      }
    }
    const y = descente(L, B);
    const x = remontee(U, y);
    out.textContent = txt + "\nL =\n" + fmtMat(L) + "\n\nU =\n" + fmtMat(U) + "\n\ny = " + fmtVec(y) + "\nx = " + fmtVec(x);
  } catch (e) {
    out.textContent = "Erreur : " + e.message;
  }
}

function calcCholesky() {
  const out = document.getElementById("res");
  try {
    const { n, A, B } = lireSysteme();
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j] - A[j][i]) > 1e-8) {
          out.textContent = "Cholesky impossible : A n'est pas symétrique.";
          return;
        }
      }
    }
    const m = mineursPrincipaux(A);
    let txt = "Mineurs principaux : " + m.map((d, i) => `Δ${i + 1}=${d.toFixed(4)}`).join(", ") + "\n";
    if (m.some(d => d <= 0)) {
      out.textContent = txt + "Cholesky impossible : A n'est pas définie positive.";
      return;
    }

    const L = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let s = 0;
        for (let k = 0; k < j; k++) s += L[i][k] * L[j][k];
        L[i][j] = i === j ? Math.sqrt(A[i][i] - s) : (A[i][j] - s) / L[j][j];
      }
    }
    const Lt = L[0].map((_, j) => L.map(r => r[j]));
    const y = descente(L, B);
    const x = remontee(Lt, y);
    out.textContent = txt + "\nL =\n" + fmtMat(L) + "\n\nL^T =\n" + fmtMat(Lt) + "\n\ny = " + fmtVec(y) + "\nx = " + fmtVec(x);
  } catch (e) {
    out.textContent = "Erreur : " + e.message;
  }
}

function calcJacobi() {
  const out = document.getElementById("res");
  try {
    const { n, A, B } = lireSysteme();
    const kMax = lireNbIter();
    for (let i = 0; i < n; i++) {
      if (Math.abs(A[i][i]) < 1e-12) throw new Error(`Élément diagonal nul en A(${i + 1},${i + 1}).`);
    }
    const J = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : -A[i][j] / A[i][i]));
    const c = B.map((v, i) => v / A[i][i]);
    const rho = rayonSpectral(J);

    let txt = "Matrice J =\n" + fmtMat(J) + `\n\nRayon spectral ρ(J) ≈ ${rho.toFixed(4)} (${rho < 1 ? "convergence" : "divergence possible"})\n\n`;
    let x = Array(n).fill(0);
    txt += `k = 0 : ${fmtVec(x)}\n`;
    for (let k = 1; k <= kMax; k++) {
      x = mulMatVec(J, x).map((v, i) => v + c[i]);
      txt += `k = ${k} : ${fmtVec(x)}\n`;
    }
    out.textContent = txt;
  } catch (e) {
    out.textContent = "Erreur : " + e.message;
  }
}

function calcGS() {
  const out = document.getElementById("res");
  try {
    const { n, A, B } = lireSysteme();
    const kMax = lireNbIter();
    const DE = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j <= i ? A[i][j] : 0));
    const mF = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j > i ? -A[i][j] : 0));
    const DEinv = invMat(DE);
    const G = mulMat(DEinv, mF);
    const c = mulMatVec(DEinv, B);
    const rho = rayonSpectral(G);

    let txt = "Matrice G =\n" + fmtMat(G) + `\n\nRayon spectral ρ(G) ≈ ${rho.toFixed(4)} (${rho < 1 ? "convergence" : "divergence possible"})\n\n`;
    let x = Array(n).fill(0);
    txt += `k = 0 : ${fmtVec(x)}\n`;
    for (let k = 1; k <= kMax; k++) {
      x = mulMatVec(G, x).map((v, i) => v + c[i]);
      txt += `k = ${k} : ${fmtVec(x)}\n`;
    }
    out.textContent = txt;
  } catch (e) {
    out.textContent = "Erreur : " + e.message;
  }
}

function effacer() {
  document.getElementById("res").textContent = "";
}

creerGrille();