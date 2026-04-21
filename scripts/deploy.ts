import { network } from "hardhat";

const { ethers } = await network.create();

async function main() {
  const [deployer] = await ethers.getSigners();

  const seller = "0xA93E0Eb015994DdAfD5e86F6b476215CFf137C25";
  const arbitrator = "0x9867673Bdd85E5969Ed6632253E6ce07d85CE04e";

  const Escrow = await ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy(seller, arbitrator);

  await escrow.waitForDeployment();

  console.log("Escrow deployed to:", await escrow.getAddress());
}

main();