import { KueiJinSheet } from "../sheets/kuei-jin-sheet.js";

const MODULE_ID = "vampiros-do-oriente";

Hooks.once("init", () => {
  try {
    const actorTypes = Object.keys(game.system?.documentTypes?.Actor ?? {});
    const options = {
      makeDefault: false,
      label: "Ficha Kuei-jin (Vampiros do Oriente)"
    };

    if (actorTypes.length > 0) {
      options.types = actorTypes;
    }

    foundry.applications.apps.DocumentSheetConfig.registerSheet(
      Actor,
      MODULE_ID,
      KueiJinSheet,
      options
    );

    console.log(`${MODULE_ID} | Ficha registrada para tipos de Actor:`, actorTypes);
  } catch (err) {
    console.error(`${MODULE_ID} | Erro ao registrar KueiJinSheet:`, err);
  }
});
