import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();

  const seller = "SELLER_ADDRESS";
  const arbitrator = "ARBITRATOR_ADDRESS";

  const Escrow = await ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy(seller, arbitrator);

  await escrow.waitForDeployment();

  console.log("Escrow deployed to:", await escrow.getAddress());
}

main();