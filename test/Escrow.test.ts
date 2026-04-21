import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("Escrow", function () {
  it("Should deposit and release funds", async function () {
    const [buyer, seller, arbitrator] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow", buyer);
    const escrow = (await Escrow.deploy(
      seller.address,
      arbitrator.address,
    )) as any;

    await escrow.connect(buyer).deposit({ value: ethers.parseEther("1") });

    await escrow.connect(buyer).releaseFunds();

    const balance = await ethers.provider.getBalance(seller.address);
    expect(balance).to.be.gt(0);
  });
});