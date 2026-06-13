import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// menagerie contract on GenLayer Bradbury Testnet (account RockDockMusic)
export const CONTRACT_ADDRESS =
  '0x678447044f8A6CBC8c4D8Be1Fd1edA51BbFE8eE0' as `0x${string}`;
export const DEPLOY_TX = '0xa60c68aa1b37d053c5ce8154b3b83905df6099bec5970a7b7177f2f73bb0db63';

export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';
export const DOCS = 'https://docs.genlayer.com';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

// ---- taxonomy -----------------------------------------------------------

export type Element =
  | 'EMBER'
  | 'TIDE'
  | 'GALE'
  | 'STONE'
  | 'SPARK'
  | 'SHADE'
  | 'BLOOM'
  | 'FROST'
  | string;

export type Rarity = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'MYTHIC' | string;

// ---- shapes returned by the contract views ------------------------------

export interface Creature {
  id: string;
  seed: string;
  name: string;
  lore: string;
  element: Element;
  rarity: Rarity;
  power: number;
  summoner: string;
}

export interface LedgerEvent {
  creature: string;
  name: string;
  element: Element;
  rarity: Rarity;
  power: number;
  summoner: string;
}

export interface Stats {
  creatures: number;
  mythic: number;
  elements: number;
}

// ---- resilient reads ----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  // genlayer-js may return Map instances for dicts.
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function asCreature(raw: unknown): Creature {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: String(r.id ?? ''),
    seed: String(r.seed ?? ''),
    name: String(r.name ?? ''),
    lore: String(r.lore ?? ''),
    element: String(r.element ?? ''),
    rarity: String(r.rarity ?? ''),
    power: num(r.power),
    summoner: String(r.summoner ?? ''),
  };
}

function asLedgerEvent(raw: unknown): LedgerEvent {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    creature: String(r.creature ?? ''),
    name: String(r.name ?? ''),
    element: String(r.element ?? ''),
    rarity: String(r.rarity ?? ''),
    power: num(r.power),
    summoner: String(r.summoner ?? ''),
  };
}

export async function fetchCreatures(start = 0): Promise<Creature[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_creatures',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asCreature);
}

export async function fetchCreature(id: string): Promise<Creature> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_creature',
      args: [id],
    }),
  );
  return asCreature(normalize(raw));
}

export async function fetchLedger(start = 0): Promise<LedgerEvent[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_ledger',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asLedgerEvent);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_stats',
      args: [],
    }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    creatures: num(r.creatures),
    mythic: num(r.mythic),
    elements: num(r.elements),
  };
}

// ---- writes -------------------------------------------------------------

export function summon(client: WalletClient, seed: string) {
  return client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'summon',
    args: [seed],
    value: 0n,
  });
}

// ---- transaction polling ------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  name: string;
  lore?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

// The summon leader receipt holds the creature FLAVOR (name + lore), with no
// verdict/decision key. Read it tolerantly to tease the creature mid-consensus.
export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const eq = pick(first, 'eq_outputs');
    const slot = pick(eq, '0');

    const candidates: unknown[] = [];
    if (slot && typeof slot === 'object') {
      candidates.push(pick(slot, 'readable'));
      candidates.push(pick(slot, 'payload'));
    }
    candidates.push(slot);

    for (const cand of candidates) {
      const parsed = parseFlavor(cand);
      if (parsed) return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function parseFlavor(value: unknown): LeaderDraft | null {
  if (value == null) return null;
  if (value instanceof Map || (typeof value === 'object' && !Array.isArray(value))) {
    const name = pick(value, 'name');
    if (typeof name === 'string' && name.trim().length > 0) {
      const lore = pick(value, 'lore');
      return { name: name.trim(), lore: typeof lore === 'string' ? lore : undefined };
    }
  }
  if (typeof value !== 'string' || value.length === 0) return null;

  let text = value;
  // The payload may be a base64 string; decode if possible.
  try {
    if (/^[A-Za-z0-9+/=\s]+$/.test(value) && value.length % 4 === 0) {
      const decoded = atob(value.replace(/\s+/g, ''));
      if (decoded.includes('{')) text = decoded;
    }
  } catch {
    /* keep original text */
  }

  // Scan from the END for a JSON object that contains "name".
  for (let i = text.length - 1; i >= 0; i--) {
    if (text[i] !== '{') continue;
    try {
      const obj = JSON.parse(text.slice(i));
      if (obj && typeof obj === 'object' && 'name' in obj) {
        const name = String((obj as Record<string, unknown>).name ?? '').trim();
        if (name.length === 0) continue;
        const loreRaw = (obj as Record<string, unknown>).lore;
        return { name, lore: typeof loreRaw === 'string' ? loreRaw : undefined };
      }
    } catch {
      /* keep scanning earlier braces */
    }
  }
  return null;
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
