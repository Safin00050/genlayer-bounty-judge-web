# BountyEscrowJudge Web Console

Live Next.js web application for the **BountyEscrowJudge** Intelligent Contract deployed on GenLayer Studionet.

## Live Contract

* Network: GenLayer Studionet (Chain ID `61999`)
* Contract Address: `0x42cbe8f3e10894cb36C2eA76bD36FCDd94395Aa7`
* Explorer: https://explorer-studio.genlayer.com/address/0x42cbe8f3e10894cb36C2eA76bD36FCDd94395Aa7
* Contract Source Repository: https://github.com/Safin00050/genlayer-bounty-judge

## Key Capabilities

* Live on chain stats bar reading `get_stats()` directly from Studionet through a CORS safe `/api/rpc` proxy.
* Filterable and searchable bounty ledger reading `list_bounties(0, 50)` with weighted rubric breakdown tables.
* Dual wallet support: connect MetaMask with one click Studionet network configuration, or launch an Instant Sandbox Wallet funded with 50 test GEN via `sim_fundAccount` plus one click switching to a fresh Hunter wallet.
* Full live contract workflows: publish structured JSON or plain text rubric bounties (`create_bounty`), submit public deliverable URLs (`submit_deliverable`), run live Optimistic Democracy consensus judging (`judge_submission`), file a single appeal (`appeal_submission`), and cancel open bounties (`cancel_bounty`).

## Local Development and Verification

```bash
npm install
npm run check:prose
npm run test:live
npm run build
```
