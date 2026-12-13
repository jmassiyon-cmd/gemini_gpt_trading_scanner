export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response("GPT BOT is online!");
    }

    if (url.pathname === "/telegram" && request.method === "POST") {
      const update = await request.json();
      const message = update.message;

      if (!message) {
        return new Response("OK");
      }

      const chatId = message.chat.id;
      const command = message.text || "";

      let reply = "Bienvenue sur GPT BOT !";

      if (command === "/start") {
        reply = "Bienvenue sur GPT BOT !\n\nUtilise /help pour voir les commandes.";
      } else if (command === "/help") {
        reply = "Commandes disponibles :\n/start - Démarrer\n/scan - Scanner un graphique\n/forex - Marché Forex\n/otc - Marché OTC\n/duration - Choisir la durée\n/signals - Voir les signaux";
      } else if (command === "/scan") {
        reply = "Scanner bientôt disponible. Envoie un graphique lorsque cette fonction sera activée.";
      } else if (command === "/forex") {
        reply = "Mode Forex sélectionné.";
      } else if (command === "/otc") {
        reply = "Mode OTC sélectionné.";
      } else {
        reply = "Commande non reconnue. Utilise /help.";
      }

      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: reply
          })
        }
      );

      if (!telegramResponse.ok) {
        return new Response("Telegram error", { status: 500 });
      }

      return new Response("OK");
    }

    return new Response("Not found", { status: 404 });
  }
};
