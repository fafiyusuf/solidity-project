const factoryAbi = [
  "event EscrowCreated(address indexed escrow, address indexed buyer, address indexed seller, address arbitrator)",
  "function createEscrow(address seller, address arbitrator) external returns (address)",
];

const FACTORY_ADDRESS = "0xf1714f19f89F869D2f1e683e5a36EF433880E62B";

const state = {
  provider: null,
  signer: null,
  account: null,
};

const factoryDisplay = document.getElementById("factoryAddress");
const sellerInput = document.getElementById("sellerAddress");
const arbitratorInput = document.getElementById("arbitratorAddress");
const connectBtn = document.getElementById("connectBtn");
const createBtn = document.getElementById("createBtn");
const walletStatus = document.getElementById("walletStatus");
const txStatus = document.getElementById("txStatus");
const resultBox = document.getElementById("resultBox");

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

async function createEscrow() {
  clearResult();

  if (!state.signer) {
    setStatus(txStatus, "Transaction: connect wallet first");
    return;
  }

  const factoryAddress = FACTORY_ADDRESS;
  const seller = sellerInput.value.trim();
  const arbitrator = arbitratorInput.value.trim();

  if (!isAddress(seller) || !isAddress(arbitrator)) {
    setStatus(txStatus, "Transaction: invalid seller or arbitrator address");
    return;
  }

  try {
    setStatus(txStatus, "Transaction: sending...");

    const factory = new ethers.Contract(factoryAddress, factoryAbi, state.signer);
    const tx = await factory.createEscrow(seller, arbitrator);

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

if (factoryDisplay) {
  factoryDisplay.textContent = FACTORY_ADDRESS;
}
