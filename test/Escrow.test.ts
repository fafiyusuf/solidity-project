import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("Escrow", function () {
  it("Should deposit and release funds", async function () {
    const [buyer, seller, arbitrator] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow", buyer);
    const escrow = (await Escrow.deploy(
      buyer.address,
      seller.address,
      arbitrator.address,
      "Test Item",
      "ORDER-1",
    )) as any;

    await escrow.connect(buyer).deposit({ value: ethers.parseEther("1") });

    await escrow.connect(buyer).releaseFunds();

    const balance = await ethers.provider.getBalance(seller.address);
    expect(balance).to.be.gt(0);
  });
});

describe("EscrowFactory", function () {
  it("Should create a new escrow with provided addresses", async function () {
    const [buyer, seller, arbitrator] = await ethers.getSigners();

    const EscrowFactory = await ethers.getContractFactory(
      "EscrowFactory",
      buyer,
    );
    const factory = (await EscrowFactory.deploy()) as any;

    const tx = await factory.createEscrow(
      seller.address,
      arbitrator.address,
      "Factory Item",
      "ORDER-2",
    );
    const receipt = await tx.wait();

    const parsedLogs = receipt.logs
      .map((log: any) => {
        try {
          return factory.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    const event = parsedLogs.find(
      (log: any) => log.name === "EscrowCreated",
    );
    const escrowAddress = event.args.escrow as string;

    const escrow = (await ethers.getContractAt(
      "Escrow",
      escrowAddress,
      buyer,
    )) as any;

    expect(await escrow.buyer()).to.equal(buyer.address);
    expect(await escrow.seller()).to.equal(seller.address);
    expect(await escrow.arbitrator()).to.equal(arbitrator.address);
  });
});