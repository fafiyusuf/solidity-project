import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();

  const EscrowFactory = await ethers.getContractFactory("EscrowFactory");
  const factory = await EscrowFactory.deploy();

  await factory.waitForDeployment();

  console.log("EscrowFactory deployed to:", await factory.getAddress());
  console.log("Deployer:", deployer.address);
}

main();