<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Scanner IA Pocket Option</title>
  <script src="https://telegram.org"></script>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #0f172a;
      color: #f8fafc;
      margin: 0;
      padding: 16px;
      text-align: center;
    }
    h2 { margin-top: 0; font-size: 1.3rem; color: #38bdf8; }
   
    /* Sélecteur de temps */
    .timeframes {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-bottom: 16px;
    }
    .tf-btn {
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      padding: 8px 12px;
      border-radius: 8px;
      font-weight: bold;
      cursor: pointer;
    }
    .tf-btn.active {
      background: #0284c7;
      color: white;
      border-color: #38bdf8;
    }

    /* Cadre Caméra */
    .camera-box {
      position: relative;
      width: 100%;
      max-width: 400px;
      height: 260px;
      margin: 0 auto 16px;
      background: #000;
      border-radius: 14px;
      overflow: hidden;
      border: 2px solid #38bdf8;
    }
    video, canvas {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .scan-line {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 3px;
      background: #22c55e;
      box-shadow: 0 0 10px #22c55e;
      animation: scan 2s infinite linear;
      display: none;
    }
    @keyframes scan {
      0% { top: 0; }
      100% { top: 100%; }
    }

    /* Bouton Principal */
    .btn-scan {
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: white;
      border: none;
      padding: 14px 24px;
      font-size: 1.1rem;
      font-weight: bold;
      border-radius: 12px;
      width: 100%;
      max-width: 400px;
      cursor: pointer;
    }
    .btn-scan:disabled { opacity: 0.5; }

    /* Résultat */
    #result-card {
      display: none;
      margin: 18px auto 0;
      max-width: 400px;
      background: #1e293b;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid #334155;
    }
    .call { color: #22c55e; font-size: 1.6rem; font-weight: bold; }
    .put { color: #ef4444; font-size: 1.6rem; font-weight: bold; }
  </style>
</head>
<body>

  <h2>📷 Scanner de Graphique IA</h2>

  <!-- Choix du Timeframe -->
  <div class="timeframes">
    <button class="tf-btn active" onclick="selectTF(this, '5s')">5s</button>
    <button class="tf-btn" onclick="selectTF(this, '15s')">15s</button>
    <button class="tf-btn" onclick="selectTF(this, '1m')">1m</button>
    <button class="tf-btn" onclick="selectTF(this, '3m')">3m</button>
    <button class="tf-btn" onclick="selectTF(this, '5m')">5m</button>
  </div>

  <!-- Caméra -->
  <div class="camera-box">
    <video id="video" autoplay playsinline></video>
    <canvas id="canvas" style="display:none;"></canvas>
    <div id="scan-line" class="scan-line"></div>
  </div>

  <button id="scan-btn" class="btn-scan" onclick="scannerGraphique()">🔍 SCANNER LE GRAPHIQUE</button>

  <!-- Résultat de la prédiction -->
  <div id="result-card">
    <div id="signal-direction"></div>
    <p id="signal-details" style="color:#94a3b8; margin: 8px 0 0;"></p>
  </div>

  <script>
    const tg = window.Telegram.WebApp;
    tg.expand();

    let selectedTF = "5s";
    const video = document.getElementById("video");
    const canvas = document.getElementById("canvas");

    // Démarrer la caméra arrière du téléphone
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" }
        });
        video.srcObject = stream;
      } catch (err) {
        alert("Autorise l'accès à la caméra dans Telegram pour scanner le graphique.");
      }
    }
    startCamera();

    function selectTF(btn, tf) {
      document.querySelectorAll(".tf-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedTF = tf;
    }

    function scannerGraphique() {
      const scanLine = document.getElementById("scan-line");
      const btn = document.getElementById("scan-btn");
      const resultCard = document.getElementById("result-card");

      // Capturer l'image de la caméra
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Animation de scan
      scanLine.style.display = "block";
      btn.disabled = true;
      btn.innerText = "Analyse des bougies en cours...";
      resultCard.style.display = "none";

      // Analyse des pixels (proportion vert vs rouge sur la partie droite du graphique)
      const imageData = ctx.getImageData(canvas.width * 0.6, 0, canvas.width * 0.4, canvas.height).data;
      let greenPixels = 0;
      let redPixels = 0;

      for (let i = 0; i < imageData.length; i += 4) {
        const r = imageData[i], g = imageData[i + 1], b = imageData[i + 2];
        if (g > r + 30 && g > b + 30) greenPixels++;
        if (r > g + 30 && r > b + 30) redPixels++;
      }

      setTimeout(() => {
        scanLine.style.display = "none";
        btn.disabled = false;
        btn.innerText = "🔍 SCANNER LE GRAPHIQUE";
        resultCard.style.display = "block";

        const dirEl = document.getElementById("signal-direction");
        const detEl = document.getElementById("signal-details");

        // Logique de prédiction (Momentum / Rebond)
        if (greenPixels >= redPixels) {
          dirEl.innerHTML = `<span class="call">🟢 ACHAT (CALL)</span>`;
          detEl.innerText = `Expiration : ${selectedTF} • Momentum haussier détecté sur la zone scannée.`;
        } else {
          dirEl.innerHTML = `<span class="put">🔴 VENTE (PUT)</span>`;
          detEl.innerText = `Expiration : ${selectedTF} • Pression vendeuse détectée sur la zone scannée.`;
        }
      }, 1500);
    }
  </script>
</body>
</html>
