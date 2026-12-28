import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { analyzeRelationships } from "../analyzer/analyze.js";
import { loadInstagramExport } from "../instagram/export-parser.js";
import { getDataDirectory } from "../database/database.js";
import {
  addOperationLog, getHistory, getLatestChanges, getLatestRun, getProfileCounts,
  getRunResults, getSetting, listProtectedUsernames, saveAnalysis, setManualProtection,
  setSetting, upsertFollowerCount
} from "../database/store.js";
import { resultsToCsv } from "../reports/csv.js";
import { banner, createPrompt, printMenu, ui } from "./terminal.js";

const number = (value, fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : fallback;
};

function showResults(rows, title) {
  console.log("\n" + ui.cyan(title) + " (" + rows.length + ")");
  if (rows.length === 0) {
    console.log(ui.gray("  Nenhum perfil nesta categoria."));
    return;
  }
  for (const row of rows) {
    const count = row.followers_count === null ? "desconhecido" : Number(row.followers_count).toLocaleString("pt-BR");
    const label = row.decision === "candidate" ? ui.yellow("CANDIDATO") :
      row.decision === "protected" ? ui.cyan("PROTEGIDO") : ui.green("MANTER");
    console.log("  " + label + "  @" + row.username + "  ·  seguidores: " + count);
    console.log("           " + ui.gray(row.profile_url));
    console.log("           " + ui.gray("Motivo: " + row.reason));
  }
}

function printSummary(run) {
  if (!run) {
    console.log(ui.yellow("Nenhuma analise encontrada. Importe uma exportacao primeiro."));
    return;
  }
  console.log("\n" + ui.cyan("RESUMO DA ANALISE #" + run.id));
  console.log("Conta: @" + run.account_username + " | Data: " + run.created_at);
  console.log("Seguidores: " + run.followers_total + " | Seguindo: " + run.following_total);
  console.log("Mutuos: " + run.mutual_total + " | Nao seguem de volta: " + run.non_followers_total);
  console.log("Reciprocidade inconclusiva: " + run.unknown_reciprocity_total);
  console.log("Candidatos: " + run.candidates_total + " | Protegidos: " + run.protected_total);
  console.log("Protegidos por ultrapassar o limite: " + run.threshold_protected_total);
  console.log("Informacoes incompletas: " + run.incomplete_total);
  console.log("Limite configurado: " + Number(run.threshold).toLocaleString("pt-BR"));
  if (!run.follower_list_complete) console.log(ui.red("ATENCAO: ha lacuna detectavel nos arquivos de seguidores; ausencias foram protegidas."));
}

async function importAndAnalyze(db, prompt) {
  const folder = await prompt.ask("Pasta extraida da exportacao JSON: ");
  if (!folder) return;
  const account = await prompt.ask("Nome de usuario da sua conta (sem @): ");
  if (!account) return;

  console.log(ui.gray("Lendo arquivos localmente..."));
  const exportData = await loadInstagramExport(resolve(folder));
  const threshold = number(getSetting(db, "follower_threshold", "10000"), 10000);

  const mergedCounts = new Map();
  for (const row of getProfileCounts(db)) mergedCounts.set(row.username, row);
  for (const row of exportData.profileCounts) mergedCounts.set(row.username, row);

  const analysis = analyzeRelationships({
    followers: exportData.followers,
    following: exportData.following,
    profileCounts: [...mergedCounts.values()],
    protectedUsernames: listProtectedUsernames(db),
    threshold,
    followerListComplete: exportData.followerListComplete
  });

  const runId = saveAnalysis(db, {
    accountUsername: account,
    sourceLabel: folder,
    exportData,
    analysis,
    threshold
  });

  console.log(ui.green("\nImportacao e analise salvas com sucesso."));
  console.log("Seguidores importados: " + exportData.followers.length);
  console.log("Seguindo importados: " + exportData.following.length);
  if (exportData.missingFollowerParts.length) {
    console.log(ui.red("Partes ausentes detectadas: " + exportData.missingFollowerParts.join(", ")));
  }
  if (!mergedCounts.size) {
    console.log(ui.yellow("Nenhuma contagem adicional encontrada. Perfis nao reciprocos ficarao protegidos ate informar os numeros."));
  }
  printSummary(getLatestRun(db, account));
  addOperationLog(db, runId, account, "import_analyze", "success", "Importacao local de JSON");
}

async function updateCount(db, prompt) {
  const username = await prompt.ask("Usuario do perfil (sem @): ");
  const countText = await prompt.ask("Quantidade atual de seguidores (numero inteiro): ");
  if (!/^\d+$/.test(countText)) {
    console.log(ui.red("Contagem invalida."));
    return;
  }
  const source = await prompt.ask("Origem/data da verificacao (ex.: verificacao manual em 28/12/2026): ") || "manual";
  upsertFollowerCount(db, username, Number(countText), source);
  console.log(ui.green("Contagem salva. Ela sera usada na proxima analise."));
}

async function manageProtection(db, prompt) {
  const username = await prompt.ask("Usuario do perfil (sem @): ");
  if (!username) return;
  const action = await prompt.ask("[1] Proteger  [2] Remover protecao: ");
  if (action !== "1" && action !== "2") return;
  const reason = action === "1"
    ? await prompt.ask("Motivo da protecao: ") || "Protecao manual do usuario"
    : null;
  setManualProtection(db, username, action === "1", reason);
  console.log(ui.green(action === "1" ? "Perfil protegido." : "Protecao removida."));
}

async function showHistory(db) {
  const history = getHistory(db, 20);
  console.log(ui.cyan("\nHISTORICO (ultimas 20 analises)"));
  if (!history.length) {
    console.log("Nenhuma analise registrada.");
    return;
  }
  for (const run of history) {
    console.log("#" + run.id + " @" + run.account_username + " · " + run.created_at +
      " · seguidores " + run.followers_total + " · seguindo " + run.following_total +
      " · candidatos " + run.candidates_total);
  }
  if (history.length >= 2) {
    const changes = getLatestChanges(db, history[0].account_username);
    if (changes?.previousRunId) {
      console.log(ui.cyan("\nDIFERENCAS ENTRE AS DUAS ULTIMAS EXPORTACOES"));
      console.log("Novos seguidores: " + changes.followersAdded.length);
      console.log("Seguidores ausentes na exportacao nova: " + changes.followersRemoved.length);
      console.log("Novos perfis seguidos: " + changes.followingAdded.length);
      console.log("Perfis que deixaram de ser seguidos: " + changes.followingRemoved.length);
      console.log(ui.gray("Diferencas de usuario nao provam o motivo: nome alterado, conta desativada ou exportacao parcial podem influenciar."));
    }
  }
}

async function exportCsv(db, prompt) {
  const run = getLatestRun(db);
  if (!run) {
    console.log(ui.yellow("Nenhuma analise para exportar."));
    return;
  }
  const destination = await prompt.ask("Caminho do CSV de saida: ");
  if (!destination) return;
  const path = resolve(destination);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, resultsToCsv(getRunResults(db, run.id)), "utf8");
  console.log(ui.green("CSV exportado: " + path));
}

async function settings(db, prompt) {
  const current = number(getSetting(db, "follower_threshold", "10000"), 10000);
  console.log("Limite atual: " + current.toLocaleString("pt-BR"));
  const answer = await prompt.ask("Novo limite (Enter para manter): ");
  if (!answer) return;
  if (!/^\d+$/.test(answer)) {
    console.log(ui.red("Informe um numero inteiro nao negativo."));
    return;
  }
  setSetting(db, "follower_threshold", Number(answer));
  console.log(ui.green("Configuracao atualizada."));
}

export async function runMenu(db) {
  const prompt = createPrompt();
  try {
    banner();
    console.log("Dados locais: " + getDataDirectory());
    while (true) {
      console.log("");
      printMenu();
      const choice = await prompt.ask("\nEscolha uma opcao: ");
      try {
        if (choice === "0") break;
        if (choice === "1") await importAndAnalyze(db, prompt);
        else if (choice === "2") printSummary(getLatestRun(db));
        else if (choice === "3") {
          const run = getLatestRun(db);
          if (run) showResults(getRunResults(db, run.id).filter((row) => row.follows_you !== 1), "NAO SEGUEM DE VOLTA OU DADO INCONCLUSIVO");
          else printSummary(null);
        } else if (choice === "4") {
          const run = getLatestRun(db);
          if (run) showResults(getRunResults(db, run.id, "candidate"), "CANDIDATOS A REVISAO");
          else printSummary(null);
        } else if (choice === "5") {
          const run = getLatestRun(db);
          if (run) showResults(getRunResults(db, run.id, "protected"), "PERFIS PROTEGIDOS");
          else printSummary(null);
        } else if (choice === "6") await updateCount(db, prompt);
        else if (choice === "7") await manageProtection(db, prompt);
        else if (choice === "8") await showHistory(db);
        else if (choice === "9") await settings(db, prompt);
        else if (choice === "10") await exportCsv(db, prompt);
        else console.log(ui.yellow("Opcao desconhecida."));
      } catch (error) {
        console.log(ui.red("Erro: " + error.message));
      }
    }
  } finally {
    prompt.close();
  }
}
