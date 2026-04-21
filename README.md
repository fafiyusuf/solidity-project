# Escrow Factory (Hardhat 3 + Ethers)

A minimal escrow system on Sepolia. A factory contract creates escrow instances with user-provided seller and arbitrator addresses. A vanilla JS UI lets a buyer deploy new escrows via MetaMask.

## What this solves

This escrow flow reduces trust between buyer and seller:
- Buyer deposits funds into an escrow contract.
- Buyer releases funds to the seller when satisfied.
- Arbitrator can refund the buyer if there is a dispute.

Each escrow instance is fixed to its buyer, seller, and arbitrator at creation time.

## Contracts

- `Escrow.sol`
  - `deposit()` only buyer can fund once
  - `releaseFunds()` only buyer can release once
  - `refund()` only arbitrator can refund

- `EscrowFactory.sol`
  - `createEscrow(seller, arbitrator)` deploys a new escrow
  - `EscrowCreated` event emits the new escrow address

## Deployed addresses (Sepolia)

- EscrowFactory: `0xf1714f19f89F869D2f1e683e5a36EF433880E62B`
- Deployer: `0x19B93E16e286e1616335474DCed998c12b07ca78`

## Project layout

- `contracts/` Solidity contracts
- `test/` Hardhat tests (mocha + ethers)
- `scripts/deploy.ts` Deploys the factory
- `ui/` Minimal vanilla JS frontend

## Requirements

- Node.js 22 LTS
- npm
- MetaMask (Sepolia network)

## Setup

```bash
npm install
```

Create a `.env` file:

```dotenv
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=0xYOUR_TESTNET_PRIVATE_KEY
```

Use a testnet-only wallet. Do not reuse mainnet keys.

## Run tests

```bash
npx hardhat test
```

## Deploy factory (Sepolia)

```bash
npx hardhat run --network sepolia scripts/deploy.ts
```

The script prints the factory address and deployer address.

## Use the UI

1. Open `ui/index.html` in a browser.
2. Connect MetaMask on Sepolia.
3. Enter seller and arbitrator addresses.
4. Click "Create escrow" and confirm the transaction.

The UI uses the deployed factory address by default and will display the new escrow address after confirmation.

## Etherscan

To verify creation:
- Open the factory address on Sepolia Etherscan.
- Check the latest `EscrowCreated` event for the new escrow address.

## Notes for judges

- Factory is deployed once per network and reused for all escrows.
- Each escrow instance is its own contract with isolated state.
- All interactions are on Sepolia testnet with test ETH.
