# Menagerie

**An on-chain AI generative bestiary on GenLayer.**

Menagerie does not judge what you submit, it creates. Give the loremaster a short seed and an injection-resistant AI conjures a unique creature: a name and a vivid line of lore, woven to fit a canonical element and rarity. Each summon is minted into a growing on-chain bestiary you collect and inspect.

- Live dApp: https://rockdockmusic.github.io/menagerie/
- Contract (Bradbury Testnet): [`0x678447044f8A6CBC8c4D8Be1Fd1edA51BbFE8eE0`](https://explorer-bradbury.genlayer.com/address/0x678447044f8A6CBC8c4D8Be1Fd1edA51BbFE8eE0)

## Why GenLayer (and how it stays consensus-safe)

Open-ended generation is the hard case for validator consensus: two validators will never write byte-identical prose, so comparing generated text would never settle. Menagerie splits the problem. The creature's authoritative on-chain traits, its element (one of eight), its rarity tier, and its power, are derived deterministically in contract code from the seed, so every validator computes the identical state. The language model is used only for flavor: it authors the creature's name and lore consistent with the assigned element and rarity. The equivalence principle is a custom validator via `gl.vm.run_nondet_unsafe` that accepts any well-formed creative output and forces a leader rotation only when the output is malformed, so there is no authoritative decision in the prose for validators to disagree on. This path was validated on StudioNet before deployment.

```
                  GenLayer Bradbury Testnet
+-------------------------------------------------------------+
|  Menagerie (Intelligent Contract = the backend)             |
|   storage: creatures (TreeMap), creature_ids, ledger,       |
|            counters                                         |
|   summon() -> derive element/rarity/power in code (exact),  |
|              LLM authors name + lore (flavor) -> mint        |
|   _forge(): leader_fn (exec_prompt) + validator_fn          |
|             (well-formed flavor; traits are code-derived)   |
|   views: get_creatures / get_creature / get_ledger /        |
|          get_stats                                          |
+-------------------------------------------------------------+
                         ^ reads (paged, 95s poll)
                         | writes (genlayer-js)
+-------------------------------------------------------------+
|  Static SPA (Next.js, GitHub Pages): holographic cabinet    |
+-------------------------------------------------------------+
```

## Contract methods

| Method | Kind | Signature |
| --- | --- | --- |
| `summon` | write (AI) | `(seed) -> creature_id` |
| `get_creatures` | view | `(start) -> list` (newest first, page of 20) |
| `get_creature` | view | `(creature_id) -> dict` |
| `get_ledger` | view | `(start) -> list` |
| `get_stats` | view | `() -> { creatures, mythic, elements }` |

Elements: EMBER, TIDE, GALE, STONE, SPARK, SHADE, BLOOM, FROST. Rarities: COMMON, UNCOMMON, RARE, EPIC, MYTHIC, drawn from a deterministic distribution so MYTHIC stays genuinely scarce.

## Frontend

Next.js 14 (App Router, static export), TypeScript, Framer Motion, genlayer-js, lucide-react. Art direction: Holographic specimen cabinet (deep charcoal, holo-cyan, foil reserved for the MYTHIC badge, Syne + Albert Sans + monospace). A floating header pill, a full-bleed animated summoning circle whose seed input is the hero, a featured specimen plate above a horizontal filmstrip shelf, and a forging theater that intensifies while validators deliberate and reveals the creature on consensus.

## Quick start

```bash
pip install genvm-linter
genvm-lint lint contracts/contract.py
gltest tests/integration/ -v -s --network studionet   # consensus test
cd frontend && npm install && npm run dev
```

No deposits, no custody. Users only pay network fees. Claim test GEN at https://testnet-faucet.genlayer.foundation/.

## License

MIT.
