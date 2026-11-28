window.Arago = window.Arago || {};

window.Arago.Auth = {
  // ── SHA-256 PURE JS (fonctionne partout : HTTPS, HTTP local, file://) ──
  _utf8ToBytes: function (str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code < 0xd800 || code >= 0xe000) {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      } else {
        i++;
        code = 0x10000 + (((code & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return bytes;
  },

  _bytesToUtf8: function (bytes) {
    var out = "";
    var i = 0;
    while (i < bytes.length) {
      var c = bytes[i++];
      if (c < 0x80) {
        out += String.fromCharCode(c);
      } else if (c >= 0xc0 && c < 0xe0) {
        var c2 = bytes[i++];
        out += String.fromCharCode(((c & 0x1f) << 6) | (c2 & 0x3f));
      } else if (c >= 0xe0 && c < 0xf0) {
        var b2 = bytes[i++], b3 = bytes[i++];
        out += String.fromCharCode(((c & 0x0f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f));
      } else {
        var d2 = bytes[i++], d3 = bytes[i++], d4 = bytes[i++];
        var cp = (((c & 0x07) << 18) | ((d2 & 0x3f) << 12) | ((d3 & 0x3f) << 6) | (d4 & 0x3f)) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  },

  _sha256Bytes: function (msgBytes) {
    var K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bytes = msgBytes.slice();
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 0x100000000);
    var lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
    bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

    var W = new Array(64);
    for (var i = 0; i < bytes.length; i += 64) {
      for (var t = 0; t < 16; t++) {
        W[t] = ((bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3]) >>> 0;
      }
      for (var t2 = 16; t2 < 64; t2++) {
        var s0 = ((W[t2 - 15] >>> 7) | (W[t2 - 15] << 25)) ^ ((W[t2 - 15] >>> 18) | (W[t2 - 15] << 14)) ^ (W[t2 - 15] >>> 3);
        var s1 = ((W[t2 - 2] >>> 17) | (W[t2 - 2] << 15)) ^ ((W[t2 - 2] >>> 19) | (W[t2 - 2] << 13)) ^ (W[t2 - 2] >>> 10);
        W[t2] = (W[t2 - 16] + s0 + W[t2 - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var r = 0; r < 64; r++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var temp1 = (h + S1 + ch + K[r] + W[r]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }

    var out = [];
    for (var j = 0; j < 8; j++) {
      out.push((H[j] >>> 24) & 0xff, (H[j] >>> 16) & 0xff, (H[j] >>> 8) & 0xff, H[j] & 0xff);
    }
    return out;
  },

  sha256Hex: function (str) {
    var b = this._sha256Bytes(this._utf8ToBytes(str));
    var hex = "";
    for (var i = 0; i < b.length; i++) {
      hex += (b[i] < 16 ? "0" : "") + b[i].toString(16);
    }
    return hex;
  },

  _bytesToBase64: function (bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  },

  _base64ToBytes: function (b64) {
    var bin = atob(b64);
    var out = new Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  },

  _randomSalt: function () {
    var hex = "";
    if (window.crypto && window.crypto.getRandomValues) {
      var arr = new Uint8Array(16);
      window.crypto.getRandomValues(arr);
      for (var i = 0; i < arr.length; i++) hex += (arr[i] < 16 ? "0" : "") + arr[i].toString(16);
      return hex;
    }
    for (var j = 0; j < 32; j++) hex += Math.floor(Math.random() * 16).toString(16);
    return hex;
  },

  _xorStream: function (dataBytes, keyHex, salt) {
    var out = new Array(dataBytes.length);
    var blockIdx = 0;
    for (var i = 0; i < dataBytes.length; i += 32) {
      var ks = this._sha256Bytes(this._utf8ToBytes(keyHex + "|CTR|" + salt + "|" + blockIdx));
      blockIdx++;
      for (var k = 0; k < 32 && (i + k) < dataBytes.length; k++) {
        out[i + k] = dataBytes[i + k] ^ ks[k];
      }
    }
    return out;
  },

  // ── GESTION DES IDENTIFIANTS & CHIFFREMENT SAUVEGARDE ──
  normalizeIdentity: function (s) {
    return String(s || "").trim().replace(/\s+/g, " ").toUpperCase();
  },

  formatFullName: function (nomFamille, prenom) {
    var n = String(nomFamille || "").trim().toUpperCase();
    var p = String(prenom || "").trim();
    if (p) p = p.charAt(0).toUpperCase() + p.slice(1);
    return (n + " " + p).trim();
  },

  deriveKeyDigest: function (nomFamille, prenom, password) {
    var n = this.normalizeIdentity(nomFamille);
    var p = this.normalizeIdentity(prenom);
    return this.sha256Hex("ARAGO-BPMS-AUTH-V2|" + n + "|" + p + "|" + String(password || ""));
  },

  isAuthenticated: function (st) {
    var state = st || window.Arago.Store.load();
    return Boolean(
      state &&
      state.eleve &&
      (state.eleve.nomFamille || "").trim() &&
      (state.eleve.prenom || "").trim() &&
      (state.eleve.classe || "").trim() &&
      state.auth &&
      state.auth.authenticated &&
      state.auth.keyDigest
    );
  },

  requireAuthOrRedirect: function () {
    if (!this.isAuthenticated()) {
      window.location.href = "index.html?accueil=1";
      return false;
    }
    return true;
  },

  createSession: function (nomFamille, prenom, classe, password, emailEnseignant) {
    var st = window.Arago.Store.defaultState();
    var cleanNom = String(nomFamille || "").trim().toUpperCase();
    var cleanPrenom = String(prenom || "").trim();
    if (cleanPrenom) cleanPrenom = cleanPrenom.charAt(0).toUpperCase() + cleanPrenom.slice(1);
    var cleanClasse = String(classe || "").trim().toUpperCase();

    st.eleve.nomFamille = cleanNom;
    st.eleve.prenom = cleanPrenom;
    st.eleve.nom = this.formatFullName(cleanNom, cleanPrenom);
    st.eleve.classe = cleanClasse;
    if (emailEnseignant) st.eleve.emailEnseignant = String(emailEnseignant).trim();

    st.auth = {
      authenticated: true,
      keyDigest: this.deriveKeyDigest(cleanNom, cleanPrenom, password),
      createdAt: new Date().toISOString()
    };

    window.Arago.Store.save(st);
    return st;
  },

  verifyCurrentPassword: function (password) {
    var st = window.Arago.Store.load();
    if (!this.isAuthenticated(st)) return false;
    var candidate = this.deriveKeyDigest(st.eleve.nomFamille, st.eleve.prenom, password);
    return candidate === st.auth.keyDigest;
  },

  /**
   * Scelle et chiffre le dossier élève avant téléchargement (.json)
   * Impossible de lire ou usurper la sauvegarde sans Nom + Prénom + Mot de passe.
   */
  sealExport: function (state) {
    if (!this.isAuthenticated(state)) {
      throw new Error("Session élève non identifiée.");
    }
    var clone = JSON.parse(JSON.stringify(state));
    // Ne jamais embarquer le keyDigest dans le payload
    if (clone.auth) delete clone.auth.keyDigest;

    var salt = this._randomSalt();
    var fileKey = this.sha256Hex(state.auth.keyDigest + "|FILE|" + salt);
    var plainBytes = this._utf8ToBytes(JSON.stringify(clone));
    var cipherBytes = this._xorStream(plainBytes, fileKey, salt);
    var payloadB64 = this._bytesToBase64(cipherBytes);
    var hmac = this.sha256Hex(fileKey + "|HMAC|" + salt + "|" + payloadB64);

    return {
      format: "arago-securite-protected-v2",
      version: "2.0",
      exportedAt: new Date().toISOString(),
      notice: "Sauvegarde protégée Arago Sécurité — Nom, Prénom et Mot de passe requis pour le chargement.",
      salt: salt,
      hmac: hmac,
      payload: payloadB64
    };
  },

  /**
   * Déverrouille une sauvegarde .json protégée avec Nom, Prénom et Mot de passe
   */
  unsealImport: function (parsedObj, nomFamille, prenom, password) {
    if (!parsedObj || typeof parsedObj !== "object") {
      return { ok: false, error: "Fichier JSON invalide." };
    }
    var n = String(nomFamille || "").trim();
    var p = String(prenom || "").trim();
    var pwd = String(password || "");
    if (!n || !p || !pwd) {
      return { ok: false, error: "Veuillez saisir votre Nom, votre Prénom et votre Mot de passe." };
    }

    // Format sécurisé v2
    if (parsedObj.format === "arago-securite-protected-v2") {
      if (!parsedObj.salt || !parsedObj.hmac || !parsedObj.payload) {
        return { ok: false, error: "Fichier de sauvegarde corrompu ou incomplet." };
      }
      var candidateDigest = this.deriveKeyDigest(n, p, pwd);
      var fileKey = this.sha256Hex(candidateDigest + "|FILE|" + parsedObj.salt);
      var expectedHmac = this.sha256Hex(fileKey + "|HMAC|" + parsedObj.salt + "|" + parsedObj.payload);

      if (expectedHmac !== parsedObj.hmac) {
        return { ok: false, error: "Accès refusé : Nom, Prénom ou Mot de passe incorrect (ou fichier altéré)." };
      }

      try {
        var cipherBytes = this._base64ToBytes(parsedObj.payload);
        var plainBytes = this._xorStream(cipherBytes, fileKey, parsedObj.salt);
        var plainText = this._bytesToUtf8(plainBytes);
        var restored = JSON.parse(plainText);

        if (!restored || !restored.eleve || !restored.livret) {
          return { ok: false, error: "Structure de sauvegarde non reconnue après déchiffrement." };
        }
        // Double contrôle d'identité interne
        if (
          this.normalizeIdentity(restored.eleve.nomFamille) !== this.normalizeIdentity(n) ||
          this.normalizeIdentity(restored.eleve.prenom) !== this.normalizeIdentity(p)
        ) {
          return { ok: false, error: "Incohérence d'identité dans le fichier de sauvegarde." };
        }

        restored.auth = {
          authenticated: true,
          keyDigest: candidateDigest,
          createdAt: (restored.auth && restored.auth.createdAt) || new Date().toISOString()
        };
        restored.eleve.nom = this.formatFullName(restored.eleve.nomFamille, restored.eleve.prenom);
        return { ok: true, state: restored };
      } catch (err) {
        return { ok: false, error: "Impossible de déchiffrer la sauvegarde : vérifiez vos identifiants." };
      }
    }

    // Rétrocompatibilité contrôlée pour un ancien fichier v1 (non chiffré) :
    // Vérifie que Nom + Prénom correspondent au champ eleve.nom existant puis le migre avec le mot de passe saisi
    if (parsedObj.eleve && parsedObj.livret) {
      var oldFull = this.normalizeIdentity(parsedObj.eleve.nom || "");
      var nNorm = this.normalizeIdentity(n);
      var pNorm = this.normalizeIdentity(p);
      if (oldFull && (oldFull.indexOf(nNorm) === -1 || oldFull.indexOf(pNorm) === -1)) {
        return { ok: false, error: "Accès refusé : ce dossier appartient à un autre élève (Nom/Prénom non concordants)." };
      }
      parsedObj.eleve.nomFamille = n.toUpperCase();
      parsedObj.eleve.prenom = p.charAt(0).toUpperCase() + p.slice(1);
      parsedObj.eleve.nom = this.formatFullName(parsedObj.eleve.nomFamille, parsedObj.eleve.prenom);
      parsedObj.eleve.classe = parsedObj.eleve.classe || "BPMS";
      parsedObj.auth = {
        authenticated: true,
        keyDigest: this.deriveKeyDigest(n, p, pwd),
        createdAt: new Date().toISOString()
      };
      return { ok: true, state: parsedObj, migrated: true };
    }

    return { ok: false, error: "Format de fichier de sauvegarde non reconnu." };
  },

  // ── VALIDATION MOT DE PASSE ENSEIGNANT POUR RAZ D'UN MODULE ──
  // Syntaxe exacte : "B.dol RAZ module " + numéro du module (accepte 1 et 01 pour 1..9)
  verifyTeacherModuleRazPassword: function (moduleNumber, enteredPassword) {
    var num = Number(moduleNumber);
    if (!num || isNaN(num)) return false;
    var raw = String(enteredPassword || "").trim();
    var exact1 = "B.dol RAZ module " + String(num);
    var exact2 = "B.dol RAZ module " + (num < 10 ? "0" + num : String(num));
    return raw === exact1 || raw === exact2;
  },

  // ── SYSTÈME DE MODALES UNIFIÉES (IMPORT SÉCURISÉ · RAZ GLOBALE · RAZ MODULE · ACCUEIL) ──
  _openModal: function (title, bodyHtml, onMount) {
    this._closeModal();
    var overlay = document.createElement("div");
    overlay.id = "arago-modal-overlay";
    overlay.className = "arago-modal-overlay";
    overlay.innerHTML =
      '<div class="arago-modal-box" role="dialog" aria-modal="true">' +
        '<div class="arago-modal-head">' +
          '<h3>' + title + '</h3>' +
          '<button type="button" class="nav-btn" id="arago-modal-close" style="background:#fff;color:#1a1a1a;">✕</button>' +
        '</div>' +
        '<div class="arago-modal-body">' + bodyHtml + '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    document.getElementById("arago-modal-close").addEventListener("click", this._closeModal.bind(this));
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) window.Arago.Auth._closeModal();
    });
    if (onMount) onMount(overlay);
  },

  _closeModal: function () {
    var existing = document.getElementById("arago-modal-overlay");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  },

  openImportModal: function (file, onSuccess) {
    var self = this;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var parsed = null;
      try {
        parsed = JSON.parse(ev.target.result);
      } catch (err) {
        window.Arago.Config.showToast("Erreur : fichier JSON illisible ou corrompu.");
        return;
      }

      var bodyHtml =
        '<p style="font-size:13.5px;margin-bottom:12px;">Fichier sélectionné : <strong>' + file.name.replace(/</g, "&lt;") + '</strong>.<br>' +
        'Pour empêcher toute usurpation de sauvegarde, saisissez votre <strong>Nom</strong>, votre <strong>Prénom</strong> et votre <strong>Mot de passe</strong> :</p>' +
        '<div class="field-group"><label>Nom de famille *</label><input type="text" id="imp_nom" placeholder="Ex : DUPONT" autocomplete="off"></div>' +
        '<div class="field-group"><label>Prénom *</label><input type="text" id="imp_prenom" placeholder="Ex : Lucas" autocomplete="off"></div>' +
        '<div class="field-group"><label>Mot de passe de la sauvegarde *</label>' +
          '<div class="pwd-wrap"><input type="password" id="imp_pwd" placeholder="Saisissez votre mot de passe" autocomplete="current-password">' +
          '<button type="button" class="pwd-eye" data-toggle-pwd="imp_pwd" title="Afficher / masquer">👁</button></div></div>' +
        '<div id="imp_err" style="margin:8px 0;"></div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">' +
          '<button type="button" class="btn btn-secondary" id="imp_cancel">Annuler</button>' +
          '<button type="button" class="btn btn-primary" id="imp_submit">🔓 Déverrouiller et charger</button>' +
        '</div>';

      self._openModal("📂 Chargement sécurisé de sauvegarde", bodyHtml, function (ov) {
        self._bindPwdToggles(ov);
        document.getElementById("imp_cancel").addEventListener("click", function () { self._closeModal(); });
        var doSubmit = function () {
          var n = document.getElementById("imp_nom").value;
          var p = document.getElementById("imp_prenom").value;
          var pw = document.getElementById("imp_pwd").value;
          var res = self.unsealImport(parsed, n, p, pw);
          if (!res.ok) {
            document.getElementById("imp_err").innerHTML = '<div class="feedback-banner veto" style="margin:0;">' + res.error + '</div>';
            return;
          }
          window.Arago.Store.save(res.state);
          self._closeModal();
          window.Arago.Config.showToast("Sauvegarde déverrouillée et chargée avec succès !");
          if (onSuccess) onSuccess(res.state);
          else window.location.reload();
        };
        document.getElementById("imp_submit").addEventListener("click", doSubmit);
        document.getElementById("imp_pwd").addEventListener("keydown", function (e) { if (e.key === "Enter") doSubmit(); });
        document.getElementById("imp_nom").focus();
      });
    };
    reader.readAsText(file);
  },

  openGlobalResetModal: function (onSuccess) {
    var self = this;
    var st = window.Arago.Store.load();
    var isAuth = this.isAuthenticated(st);

    var bodyHtml =
      '<div class="feedback-banner warn" style="margin-top:0;"><strong>⚠ Attention — Action irréversible :</strong><br>' +
      'Cette remise à « 0 » va effacer <strong>l\'ensemble des modules effectués</strong> (étapes, brouillons, LDVELH, évaluations, fiches E32) ainsi que <strong>toute la fiche de compétences (Livret)</strong>. Votre identité de session reste conservée.</div>' +
      '<p style="font-size:13px;margin:10px 0;">Pensez à sauvegarder votre dossier avant si vous souhaitez conserver une archive.</p>' +
      (isAuth
        ? '<div class="field-group"><label>Confirmez avec votre mot de passe élève *</label>' +
            '<div class="pwd-wrap"><input type="password" id="raz_all_pwd" placeholder="Votre mot de passe personnel">' +
            '<button type="button" class="pwd-eye" data-toggle-pwd="raz_all_pwd" title="Afficher / masquer">👁</button></div></div>'
        : '') +
      '<div id="raz_all_err" style="margin:8px 0;"></div>' +
      '<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:14px;">' +
        '<button type="button" class="btn btn-secondary" id="raz_all_save">💾 Sauvegarder avant</button>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-secondary" id="raz_all_cancel">Annuler</button>' +
          '<button type="button" class="btn btn-danger" id="raz_all_confirm">🔄 Confirmer la remise à 0</button>' +
        '</div>' +
      '</div>';

    this._openModal("🔄 Remise à « 0 » complète", bodyHtml, function (ov) {
      self._bindPwdToggles(ov);
      document.getElementById("raz_all_cancel").addEventListener("click", function () { self._closeModal(); });
      document.getElementById("raz_all_save").addEventListener("click", function () { window.Arago.Store.exportJSON(); });

      var doReset = function () {
        if (isAuth) {
          var pw = document.getElementById("raz_all_pwd").value;
          if (!self.verifyCurrentPassword(pw)) {
            document.getElementById("raz_all_err").innerHTML = '<div class="feedback-banner veto" style="margin:0;">Mot de passe élève incorrect : remise à zéro annulée.</div>';
            return;
          }
        }
        window.Arago.Store.resetAllProgress();
        self._closeModal();
        window.Arago.Config.showToast("Tous les modules et la fiche de compétences ont été remis à 0.");
        if (onSuccess) onSuccess();
        else window.location.reload();
      };

      document.getElementById("raz_all_confirm").addEventListener("click", doReset);
      var pwEl = document.getElementById("raz_all_pwd");
      if (pwEl) {
        pwEl.addEventListener("keydown", function (e) { if (e.key === "Enter") doReset(); });
        pwEl.focus();
      }
    });
  },

  openModuleResetModal: function (moduleId, moduleMeta, onSuccess) {
    var self = this;
    var num = (moduleMeta && moduleMeta.ordre) ? Number(moduleMeta.ordre) : 0;
    var numLabel = num ? ("#" + (num < 10 ? "0" + num : num)) : "";
    var titre = (moduleMeta && moduleMeta.titre) ? moduleMeta.titre : moduleId;

    var bodyHtml =
      '<p style="font-size:13.5px;margin-bottom:10px;">Module ciblé : <strong>' + (numLabel ? numLabel + " — " : "") + titre.replace(/</g, "&lt;") + '</strong>.</p>' +
      '<div class="feedback-banner warn" style="margin-top:0;">Cette opération efface l\'intégralité de la progression de ce module (étapes, LDVELH, évaluation, fiche E32) et retire ses résultats de l\'historique des compétences.</div>' +
      '<div class="field-group" style="margin-top:12px;"><label>Mot de passe enseignant de remise à zéro du module ' + numLabel + ' *</label>' +
        '<div class="pwd-wrap"><input type="password" id="raz_mod_pwd" placeholder="Saisissez le mot de passe enseignant" autocomplete="off">' +
        '<button type="button" class="pwd-eye" data-toggle-pwd="raz_mod_pwd" title="Afficher / masquer">👁</button></div></div>' +
      '<div id="raz_mod_err" style="margin:8px 0;"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">' +
        '<button type="button" class="btn btn-secondary" id="raz_mod_cancel">Annuler</button>' +
        '<button type="button" class="btn btn-danger" id="raz_mod_confirm">🔄 Remettre le module à zéro</button>' +
      '</div>';

    this._openModal("🔐 Remise à zéro — Module " + numLabel, bodyHtml, function (ov) {
      self._bindPwdToggles(ov);
      document.getElementById("raz_mod_cancel").addEventListener("click", function () { self._closeModal(); });
      var doRaz = function () {
        var entered = document.getElementById("raz_mod_pwd").value;
        if (!self.verifyTeacherModuleRazPassword(num, entered)) {
          document.getElementById("raz_mod_err").innerHTML = '<div class="feedback-banner veto" style="margin:0;">Mot de passe enseignant incorrect pour le module ' + numLabel + '.</div>';
          return;
        }
        window.Arago.Store.resetModule(moduleId);
        self._closeModal();
        window.Arago.Config.showToast("Module " + numLabel + " remis à zéro !");
        if (onSuccess) onSuccess();
        else window.location.reload();
      };
      document.getElementById("raz_mod_confirm").addEventListener("click", doRaz);
      document.getElementById("raz_mod_pwd").addEventListener("keydown", function (e) { if (e.key === "Enter") doRaz(); });
      document.getElementById("raz_mod_pwd").focus();
    });
  },

  openLogoutModal: function () {
    var self = this;
    var st = window.Arago.Store.load();
    var bodyHtml =
      '<p style="font-size:13.5px;margin-bottom:12px;">Session actuelle : <strong>' + (st.eleve.nom || "Élève").replace(/</g, "&lt;") + (st.eleve.classe ? " (" + st.eleve.classe + ")" : "") + '</strong>.</p>' +
      '<div class="feedback-banner warn" style="margin-top:0;">Sur un poste partagé du lycée, pensez à <strong>sauvegarder votre dossier (.json)</strong> avant de fermer votre session pour pouvoir reprendre votre travail la prochaine fois.</div>' +
      '<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:14px;">' +
        '<button type="button" class="btn btn-primary" id="lo_save">💾 Sauvegarder mon dossier</button>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-secondary" id="lo_cancel">Rester connecté</button>' +
          '<button type="button" class="btn btn-danger" id="lo_quit">👤 Fermer la session (Page d\'accueil)</button>' +
        '</div>' +
      '</div>';

    this._openModal("👤 Page d'accueil & Changement d'élève", bodyHtml, function () {
      document.getElementById("lo_cancel").addEventListener("click", function () { self._closeModal(); });
      document.getElementById("lo_save").addEventListener("click", function () { window.Arago.Store.exportJSON(); });
      document.getElementById("lo_quit").addEventListener("click", function () {
        window.Arago.Store.clearFullSession();
        self._closeModal();
        window.location.href = "index.html?accueil=1";
      });
    });
  },

  _bindPwdToggles: function (scope) {
    (scope || document).querySelectorAll("[data-toggle-pwd]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var inp = document.getElementById(btn.getAttribute("data-toggle-pwd"));
        if (!inp) return;
        inp.type = inp.type === "password" ? "text" : "password";
      });
    });
  }
};
