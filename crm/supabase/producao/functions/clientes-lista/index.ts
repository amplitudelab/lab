// Lista interna de sites de clientes. Só responde com os sites depois do código de acesso do dono.
// O código nunca fica aqui nem no repositório: a conferência usa o hash em `access_codes`, o mesmo do CRM.
// Para incluir um cliente novo, acrescente uma linha em SITES e faça o deploy desta função.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SITES = [
  {
    nome: "BRUXO",
    sobre: "DJ · Progressive, Hard e Hi-Tech · nov 2026",
    url: "../bruxo/",
    endereco: "amplitudelab.github.io/lab/bruxo/",
    inicial: "BX",
    cor: "#e0a44a",
    fundo: "#2a1038",
  },
  {
    nome: "Bruno Zampieri",
    sobre: "Criador · modelagem, drone e massoterapia · nov 2026",
    url: "../bruno-zampieri/",
    endereco: "amplitudelab.github.io/lab/bruno-zampieri/",
    inicial: "BZ",
    cor: "#ffb35c",
    fundo: "#2a1c13",
  },
  {
    nome: "DARKY",
    sobre: "DJ · Darky, Slowly e Obskurial · nov 2026",
    url: "../darky/",
    endereco: "amplitudelab.github.io/lab/darky/",
    inicial: "DK",
    cor: "#9a6bff",
    fundo: "#120a22",
  },
  {
    nome: "LINNX",
    sobre: "DJ · Progressive trance e acelerado · nov 2026",
    url: "../linnx/",
    endereco: "amplitudelab.github.io/lab/linnx/",
    inicial: "LX",
    cor: "#ff3fb0",
    fundo: "#1c0716",
  },
  {
    nome: "ARCANNE",
    sobre: "DJ e produtor · psy-trance ao techno · nov 2026",
    url: "../arcanne/",
    endereco: "amplitudelab.github.io/lab/arcanne/",
    inicial: "AR",
    cor: "#ff5a1f",
    fundo: "#0b0b0c",
  },
  {
    nome: "Impact Groove",
    sobre: "DJ e produtor · lançamento My LSD Song · nov 2026",
    url: "../impactgroove/",
    endereco: "amplitudelab.github.io/lab/impactgroove/",
    inicial: "IG",
    cor: "#ffd60a",
    fundo: "#0a0a0b",
  },
  {
    nome: "Éden",
    sobre: "DJ · Progressive e Melódico · nov 2026",
    url: "../eden/",
    endereco: "amplitudelab.github.io/lab/eden/",
    inicial: "ÉD",
    cor: "#c9a8ff",
    fundo: "#07070c",
  },
  {
    nome: "Catzz",
    sobre: "DJ · Hard Dance e Hard Bounce · nov 2026",
    url: "../catzz/",
    endereco: "amplitudelab.github.io/lab/catzz/",
    inicial: "CZ",
    cor: "#7dff3a",
    fundo: "#0b0a0d",
  },
  {
    nome: "Moriá Pisos",
    sobre: "Loja · pisos vinílicos, laminados e reformas · nov 2026",
    url: "../moria-pisos/",
    endereco: "amplitudelab.github.io/lab/moria-pisos/",
    inicial: "MP",
    cor: "#c9a86a",
    fundo: "#2b1f17",
  },
  {
    nome: "Macedo",
    sobre: "DJ e produtor · psytrance sem fronteiras · nov 2026",
    url: "../macedo/",
    endereco: "amplitudelab.github.io/lab/macedo/",
    inicial: "MC",
    cor: "#ffd21a",
    fundo: "#2453b8",
  },
  {
    nome: "Angel D-Nix",
    sobre: "DJ e produtora · Progressive Trance · dez 2026",
    url: "../angel-dnix/",
    endereco: "amplitudelab.github.io/lab/angel-dnix/",
    inicial: "AD",
    cor: "#8fdcff",
    fundo: "#0b1220",
  },
  {
    nome: "Kay Massucato",
    sobre: "DJ · Progressive Trance · dez 2026",
    url: "../kay-massucato/",
    endereco: "amplitudelab.github.io/lab/kay-massucato/",
    inicial: "KM",
    cor: "#f58ae6",
    fundo: "#0b0609",
  },
  {
    nome: "Letícia Galera",
    sobre: "Massoterapia humanizada · Zona Leste · dez 2026",
    url: "https://symbiozyy.github.io/leticiagalera/",
    endereco: "symbiozyy.github.io/leticiagalera/",
    inicial: "LG",
    cor: "#f5c98e",
    fundo: "#140c0a",
  },
  {
    nome: "MHAVCK",
    sobre: "DJ e produtor · Melodic Techno · Polônia · dez 2026",
    url: "https://amplitudelab.github.io/mhavck/",
    endereco: "amplitudelab.github.io/mhavck/",
    inicial: "MH",
    cor: "#f1f0ec",
    fundo: "#242424",
  },
];

const SLUG = "amplitudelab";
const IP_LIMIT = 5, IP_JANELA = 15, TENANT_LIMIT = 10, TENANT_JANELA = 60;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const hex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => Uint8Array.from(s.match(/../g)!.map((x) => parseInt(x, 16)));

async function derive(code: string, salt: string, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(salt), iterations }, key, 256));
}
// comparação de tempo fixo, para o erro não contar quanto do código estava certo
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const since = (min: number) => new Date(Date.now() - min * 60000).toISOString();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Pedido inválido." }, 400); }
  const code = String(b.code ?? "").trim().toLowerCase();

  const { data: tenant } = await admin.from("tenants").select("id").eq("slug", SLUG).maybeSingle();
  if (!tenant) return json({ error: "Código incorreto." }, 401);

  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "desconhecido").split(",")[0].trim();
  const [{ count: porIp }, { count: porTenant }] = await Promise.all([
    admin.from("access_code_attempts").select("id", { count: "exact", head: true }).eq("ip", ip).gte("at", since(IP_JANELA)),
    admin.from("access_code_attempts").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).gte("at", since(TENANT_JANELA)),
  ]);
  if ((porIp ?? 0) >= IP_LIMIT || (porTenant ?? 0) >= TENANT_LIMIT) {
    return json({ error: "Muitas tentativas. Aguarde um pouco e tente de novo." }, 429);
  }

  const { data: row } = await admin.from("access_codes").select("salt, hash, iterations").eq("tenant_id", tenant.id).maybeSingle();
  const ok = !!row && !!code && same(await derive(code, row.salt, row.iterations), row.hash);
  if (!ok) {
    await admin.from("access_code_attempts").insert({ tenant_id: tenant.id, ip });
    await admin.from("access_code_attempts").delete().lt("at", since(1440));
    return json({ error: "Código incorreto." }, 401);
  }

  return json({ sites: SITES });
});
