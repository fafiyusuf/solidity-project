# Marketplace Escrow (Hardhat 3 + Ethers)

A marketplace escrow system on Sepolia. A factory contract creates escrow instances for marketplace orders with item metadata, shipping tracking, and role-based actions. A vanilla JS UI lets buyers, sellers, and arbitrators manage escrows via MetaMask.

## What this solves

This marketplace escrow flow reduces trust between buyer and seller for physical goods:
- Buyer creates escrow with item details (name, order ID).
- Buyer deposits funds into the escrow contract.
- Seller marks item as shipped when dispatched.
- Buyer confirms delivery and releases payment to seller.
- Arbitrator can refund the buyer if there is a dispute.

Each escrow instance tracks shipping status (NotShipped → Shipped → Delivered) and is fixed to its buyer, seller, and arbitrator at creation time.

## Contracts

- `Escrow.sol`
  - Stores item metadata (`itemName`, `orderId`)
  - Tracks shipping status (NotShipped, Shipped, Delivered)
  - `deposit()` only buyer can fund once
  - `releaseFunds()` only buyer can release once
  - `refund()` only arbitrator can refund
  - `markAsShipped()` only seller can mark as shipped
  - `markAsDelivered()` only buyer can confirm delivery
  - `getEscrowDetails()` returns all escrow data

- `EscrowFactory.sol`
  - `createEscrow(seller, arbitrator, itemName, orderId)` deploys a new escrow
  - `getEscrows()` returns all escrow addresses
  - `EscrowCreated` event emits escrow address and metadata

## Deployed addresses (Sepolia)

- EscrowFactory: `0xcD9af7497E77Df91CD09c0D583E83d7E5Fed05bd`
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
3. Enter item details (name, order ID), seller address, and arbitrator address.
4. Click "Create escrow" and confirm the transaction.
5. Click "Load escrows" to view all escrows and their status.
6. Perform role-based actions:
   - **Buyer**: Fund escrow, confirm delivery, release payment
   - **Seller**: Mark item as shipped
   - **Arbitrator**: Refund buyer in case of disputes

The UI uses the deployed factory address by default and displays escrow details with color-coded status badges (Not Funded, Funded, Shipped, Delivered).

## Etherscan

To verify creation:
- Open the factory address on Sepolia Etherscan.
- Check the latest `EscrowCreated` event for the new escrow address.

## Notes for judges

- Factory is deployed once per network and reused for all escrows.
- Each escrow instance is its own contract with isolated state.
- All interactions are on Sepolia testnet with test ETH.
