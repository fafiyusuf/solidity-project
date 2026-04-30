const factoryAbi = [
  "event EscrowCreated(address indexed escrow, address indexed buyer, address indexed seller, address arbitrator, string itemName, string orderId)",
  "function createEscrow(address buyer, address seller, address arbitrator, string itemName, string orderId) external returns (address)",
  "function getEscrows() external view returns (address[])",
];

const escrowAbi = [
  "function buyer() external view returns (address)",
  "function seller() external view returns (address)",
  "function arbitrator() external view returns (address)",
  "function amount() external view returns (uint)",
  "function isFunded() external view returns (bool)",
  "function isReleased() external view returns (bool)",
  "function itemName() external view returns (string)",
  "function orderId() external view returns (string)",
  "function shippingStatus() external view returns (uint8)",
  "function shippedAt() external view returns (uint)",
  "function deliveryTimeout() external view returns (uint)",
  "function deposit() external payable",
  "function releaseFunds() external",
  "function refund() external",
  "function markAsShipped() external",
  "function markAsDelivered() external",
  "function getEscrowDetails() external view returns (address, address, address, uint, bool, bool, string, string, uint8, uint, uint)",
];

const FACTORY_ADDRESS = "0x4b408F0fc9d2846e59244697036311Ad2ac475ba";

const state = {
  provider: null,
  signer: null,
  account: null,
};

const factoryDisplay = document.getElementById("factoryAddress");
const itemNameInput = document.getElementById("itemName");
const orderIdInput = document.getElementById("orderId");
const regenOrderIdBtn = document.getElementById("regenOrderIdBtn");
const buyerInput = document.getElementById("buyerAddress");
const sellerInput = document.getElementById("sellerAddress");
const arbitratorInput = document.getElementById("arbitratorAddress");
const connectBtn = document.getElementById("connectBtn");
const createBtn = document.getElementById("createBtn");
const loadEscrowsBtn = document.getElementById("loadEscrowsBtn");
const walletStatus = document.getElementById("walletStatus");
const txStatus = document.getElementById("txStatus");
const escrowsStatus = document.getElementById("escrowsStatus");
const resultBox = document.getElementById("resultBox");
const escrowsList = document.getElementById("escrowsList");

function setStatus(element, message) {
  element.textContent = message;
}

function showResult(message) {
  resultBox.textContent = message;
  resultBox.classList.add("visible");
}

function clearResult() {
  resultBox.textContent = "";
  resultBox.classList.remove("visible");
}

function isAddress(value) {
  try {
    return ethers.isAddress(value);
  } catch {
    return false;
  }
}

function generateOrderId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  let token = "";
  if (window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(2);
    window.crypto.getRandomValues(bytes);
    token = Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  } else {
    token = Math.random().toString(16).slice(2, 6).toUpperCase();
  }

  return `ORD-${year}${month}${day}-${token}`;
}

function setOrderId() {
  if (orderIdInput) {
    orderIdInput.value = generateOrderId();
  }
}

async function connectWallet() {
  if (!window.ethereum) {
    setStatus(walletStatus, "Wallet: MetaMask not detected");
    return;
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    state.provider = new ethers.BrowserProvider(window.ethereum);
    state.signer = await state.provider.getSigner();
    state.account = accounts[0];

    setStatus(walletStatus, `Wallet: ${state.account}`);
  } catch (error) {
    setStatus(walletStatus, "Wallet: connection rejected");
  }
}

function handleAccountsChanged(accounts) {
  if (!accounts || accounts.length === 0) {
    state.account = null;
    state.signer = null;
    setStatus(walletStatus, "Wallet: not connected");
    return;
  }

  state.account = accounts[0];
  if (state.provider) {
    state.provider.getSigner().then((signer) => {
      state.signer = signer;
    });
  }

  setStatus(walletStatus, `Wallet: ${state.account}`);
  loadEscrows();
}

async function createEscrow() {
  clearResult();

  if (!state.signer) {
    setStatus(txStatus, "Transaction: connect wallet first");
    return;
  }

  const factoryAddress = FACTORY_ADDRESS;
  const itemName = itemNameInput.value.trim();
  const orderId = orderIdInput.value.trim();
  const buyer = buyerInput.value.trim();
  const seller = sellerInput.value.trim();
  const arbitrator = arbitratorInput.value.trim();

  if (!itemName || !orderId) {
    setStatus(txStatus, "Transaction: item name and order ID required");
    return;
  }

  if (!isAddress(buyer) || !isAddress(seller) || !isAddress(arbitrator)) {
    setStatus(txStatus, "Transaction: invalid buyer, seller or arbitrator address");
    return;
  }

  try {
    setStatus(txStatus, "Transaction: sending...");

    const factory = new ethers.Contract(factoryAddress, factoryAbi, state.signer);
    const tx = await factory.createEscrow(buyer, seller, arbitrator, itemName, orderId);

    showResult(`Transaction sent: ${tx.hash}`);

    setStatus(txStatus, "Transaction: pending confirmation...");
    const receipt = await tx.wait();

    const event = receipt.logs
      .map((log) => {
        try {
          return factory.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find((parsed) => parsed && parsed.name === "EscrowCreated");

    if (event) {
      const escrowAddress = event.args.escrow;
      showResult(`Escrow created: ${escrowAddress}`);
      setStatus(txStatus, "Transaction: confirmed");
      setOrderId();
    } else {
      setStatus(txStatus, "Transaction: confirmed (event not found)");
    }
  } catch (error) {
    const message = error?.shortMessage || error?.message || "Unknown error";

    if (error?.code === "ACTION_REJECTED" || /user rejected/i.test(message)) {
      setStatus(txStatus, "Transaction: rejected in wallet");
    } else if (/insufficient funds/i.test(message)) {
      setStatus(txStatus, "Transaction: insufficient Sepolia ETH for gas");
    } else if (/chain|network/i.test(message)) {
      setStatus(txStatus, "Transaction: wrong network (switch to Sepolia)");
    } else {
      setStatus(txStatus, "Transaction: failed - check console");
    }

    console.error(error);
  }
}

connectBtn.addEventListener("click", connectWallet);
createBtn.addEventListener("click", createEscrow);
loadEscrowsBtn.addEventListener("click", loadEscrows);

if (window.ethereum) {
  window.ethereum.on("accountsChanged", handleAccountsChanged);
}

if (regenOrderIdBtn) {
  regenOrderIdBtn.addEventListener("click", setOrderId);
}

if (factoryDisplay) {
  factoryDisplay.textContent = FACTORY_ADDRESS;
}

setOrderId();

async function loadEscrows() {
  if (!state.provider) {
    setStatus(escrowsStatus, "Connect wallet first");
    return;
  }

  try {
    setStatus(escrowsStatus, "Loading escrows...");
    escrowsList.innerHTML = "";

    const factory = new ethers.Contract(FACTORY_ADDRESS, factoryAbi, state.provider);
    const escrowAddresses = await factory.getEscrows();

    if (escrowAddresses.length === 0) {
      setStatus(escrowsStatus, "No escrows found");
      return;
    }

    for (const escrowAddress of escrowAddresses) {
      const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.provider);
      const details = await escrow.getEscrowDetails();
      
      const [buyer, seller, arbitrator, amount, isFunded, isReleased, itemName, orderId, shippingStatus, shippedAt, deliveryTimeout] = details;
      const normalizedStatus = Number(shippingStatus);
      
      const escrowItem = createEscrowItem(
        escrowAddress,
        itemName,
        orderId,
        buyer,
        seller,
        arbitrator,
        amount,
        isFunded,
        isReleased,
        normalizedStatus
      );
      
      escrowsList.appendChild(escrowItem);
    }

    setStatus(escrowsStatus, `Loaded ${escrowAddresses.length} escrow(s)`);
  } catch (error) {
    console.error(error);
    setStatus(escrowsStatus, "Failed to load escrows");
  }
}

function createEscrowItem(address, itemName, orderId, buyer, seller, arbitrator, amount, isFunded, isReleased, shippingStatus) {
  const div = document.createElement("div");
  div.className = "escrow-item";

  const statusLabels = {
    0: "Not Funded",
    1: "Funded",
    2: "Shipped",
    3: "Delivered",
    4: "Released"
  };

  const statusClasses = {
    0: "not-funded",
    1: "funded",
    2: "shipped",
    3: "delivered",
    4: "released"
  };

  let statusValue = 1;
  if (!isFunded) {
    statusValue = 0;
  } else if (shippingStatus === 1) {
    statusValue = 2;
  } else if (shippingStatus === 2) {
    statusValue = 3;
  }

  if (isReleased) {
    statusValue = 4;
  }

  div.innerHTML = `
    <div class="escrow-item-header">
      <div>
        <div class="escrow-item-title">${escapeHtml(itemName)}</div>
        <div class="escrow-item-order">${escapeHtml(orderId)}</div>
      </div>
      <span class="escrow-status ${statusClasses[statusValue]}">${statusLabels[statusValue]}</span>
    </div>
    <div class="escrow-item-details">
      <div class="escrow-detail">
        <span>Amount</span>
        <span class="escrow-detail-value">${ethers.formatEther(amount)} ETH</span>
      </div>
      <div class="escrow-detail">
        <span>Buyer</span>
        <span class="escrow-detail-value mono">${shortenAddress(buyer)}</span>
      </div>
      <div class="escrow-detail">
        <span>Seller</span>
        <span class="escrow-detail-value mono">${shortenAddress(seller)}</span>
      </div>
    </div>
    ${renderRolePanel(buyer, seller, arbitrator)}
    <div class="escrow-actions">
      ${generateActionButtons(address, isFunded, isReleased, shippingStatus, buyer, seller, arbitrator)}
    </div>
  `;

  return div;
}

function renderRolePanel(buyer, seller, arbitrator) {
  const account = state.account ? state.account.toLowerCase() : "";
  const buyerLower = buyer.toLowerCase();
  const sellerLower = seller.toLowerCase();
  const arbitratorLower = arbitrator.toLowerCase();

  let connectedRole = "Not connected";
  if (account) {
    if (account === buyerLower) connectedRole = "Buyer";
    else if (account === sellerLower) connectedRole = "Seller";
    else if (account === arbitratorLower) connectedRole = "Arbitrator";
    else connectedRole = "Other account";
  }

  return `
    <div class="role-panel">
      <div class="role-panel-header">
        <span>Switch role</span>
        <span class="role-status">Connected: ${connectedRole}</span>
      </div>
      <div class="role-panel-body">
        <div class="role-row">
          <span class="role-label">Buyer</span>
          <span class="role-address mono">${escapeHtml(buyer)}</span>
        </div>
        <div class="role-row">
          <span class="role-label">Seller</span>
          <span class="role-address mono">${escapeHtml(seller)}</span>
        </div>
        <div class="role-row">
          <span class="role-label">Arbitrator</span>
          <span class="role-address mono">${escapeHtml(arbitrator)}</span>
        </div>
      </div>
      <div class="role-panel-footer">
        Switch your MetaMask account to the role you want to act as, then reload escrows.
      </div>
    </div>
  `;
}

function generateActionButtons(address, isFunded, isReleased, shippingStatus, buyer, seller, arbitrator) {
  const buttons = [];
  const isBuyer = state.account && state.account.toLowerCase() === buyer.toLowerCase();
  const isSeller = state.account && state.account.toLowerCase() === seller.toLowerCase();
  const isArbitrator = state.account && state.account.toLowerCase() === arbitrator.toLowerCase();

  if (!isFunded && isBuyer) {
    buttons.push(`<button class="btn accent" onclick="depositFunds('${address}')">Fund Escrow</button>`);
  }

  if (isFunded && !isReleased && isSeller && shippingStatus === 0) {
    buttons.push(`<button class="btn primary" onclick="markAsShipped('${address}')">Mark Shipped</button>`);
  }

  if (isFunded && !isReleased && isBuyer && shippingStatus === 1) {
    buttons.push(`<button class="btn accent" onclick="markAsDelivered('${address}')">Confirm Delivery (Auto-Release)</button>`);
  }

  if (isFunded && !isReleased && isArbitrator) {
    buttons.push(`<button class="btn primary" onclick="refundBuyer('${address}')">Refund Buyer</button>`);
  }

  return buttons.join("");
}

async function depositFunds(escrowAddress) {
  if (!state.signer) {
    alert("Connect wallet first");
    return;
  }

  const amount = prompt("Enter amount to deposit (in ETH):");
  if (!amount) return;

  try {
    const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.signer);
    const tx = await escrow.deposit({ value: ethers.parseEther(amount) });
    await tx.wait();
    alert("Deposit successful!");
    loadEscrows();
  } catch (error) {
    console.error(error);
    alert("Deposit failed: " + (error?.shortMessage || error?.message));
  }
}

async function releaseFunds(escrowAddress) {
  if (!state.signer) {
    alert("Connect wallet first");
    return;
  }

  try {
    const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.signer);
    const tx = await escrow.releaseFunds();
    await tx.wait();
    alert("Funds released to seller!");
    loadEscrows();
  } catch (error) {
    console.error(error);
    alert("Release failed: " + (error?.shortMessage || error?.message));
  }
}

async function refundBuyer(escrowAddress) {
  if (!state.signer) {
    alert("Connect wallet first");
    return;
  }

  if (!confirm("Are you sure you want to refund the buyer?")) return;

  try {
    const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.signer);
    const tx = await escrow.refund();
    await tx.wait();
    alert("Refund successful!");
    loadEscrows();
  } catch (error) {
    console.error(error);
    alert("Refund failed: " + (error?.shortMessage || error?.message));
  }
}

async function markAsShipped(escrowAddress) {
  if (!state.signer) {
    alert("Connect wallet first");
    return;
  }

  try {
    const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.signer);
    const tx = await escrow.markAsShipped();
    await tx.wait();
    alert("Item marked as shipped!");
    loadEscrows();
  } catch (error) {
    console.error(error);
    alert("Failed to mark as shipped: " + (error?.shortMessage || error?.message));
  }
}

async function markAsDelivered(escrowAddress) {
  if (!state.signer) {
    alert("Connect wallet first");
    return;
  }

  try {
    const escrow = new ethers.Contract(escrowAddress, escrowAbi, state.signer);
    const tx = await escrow.markAsDelivered();
    await tx.wait();
    alert("Item marked as delivered!");
    loadEscrows();
  } catch (error) {
    console.error(error);
    alert("Failed to mark as delivered: " + (error?.shortMessage || error?.message));
  }
}

function shortenAddress(address) {
  return address.slice(0, 6) + "..." + address.slice(-4);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
