import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const enabled = Boolean(stdout.isTTY && process.env.NO_COLOR === undefined);
const paint = (code, text) => enabled ? "\u001b[" + code + "m" + text + "\u001b[0m" : text;

export const ui = {
  green: (text) => paint("32;1", text),
  red: (text) => paint("31;1", text),
  cyan: (text) => paint("36;1", text),
  gray: (text) => paint("90", text),
  white: (text) => paint("37;1", text),
  yellow: (text) => paint("33;1", text)
};

export function createPrompt() {
  const rl = createInterface({ input: stdin, output: stdout });
  return {
    ask: async (message) => (await rl.question(message)).trim(),
    close: () => rl.close()
  };
}

export function banner() {
  console.log(ui.green("╔══════════════════════════════════════════════╗"));
  console.log(ui.green("║") + ui.white("          INSTAGRAM CLEANER CLI              ") + ui.green("║"));
  console.log(ui.green("║") + ui.cyan("              HENRIQUE EDITION                ") + ui.green("║"));
  console.log(ui.green("╚══════════════════════════════════════════════╝"));
  console.log(ui.gray("  Analise local · Dados oficiais · Sem senha\n"));
}

export function printMenu() {
  const lines = [
    "[1] Importar dados e analisar",
    "[2] Resumo da ultima analise",
    "[3] Ver quem nao segue de volta",
    "[4] Ver candidatos a revisao",
    "[5] Ver perfis protegidos",
    "[6] Atualizar contagem de seguidores manualmente",
    "[7] Gerenciar protecao manual",
    "[8] Historico e comparacao",
    "[9] Configuracoes",
    "[10] Exportar CSV",
    "[0] Sair"
  ];
  for (const line of lines) console.log("  " + line);
}
