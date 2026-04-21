// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Escrow {
    address public buyer;
    address public seller;
    address public arbitrator;

    uint public amount;
    bool public isFunded;
    bool public isReleased;

    constructor(address _seller, address _arbitrator) {
        buyer = msg.sender;
        seller = _seller;
        arbitrator = _arbitrator;
    }

    function deposit() external payable {
        require(msg.sender == buyer, "Only buyer can deposit");
        require(!isFunded, "Already funded");

        amount = msg.value;
        isFunded = true;
    }

    function releaseFunds() external {
        require(msg.sender == buyer, "Only buyer can release");
        require(isFunded, "Not funded");
        require(!isReleased, "Already released");

        isReleased = true;
        payable(seller).transfer(amount);
    }

    function refund() external {
        require(msg.sender == arbitrator, "Only arbitrator");
        require(isFunded, "Not funded");
        require(!isReleased, "Already released");

        payable(buyer).transfer(amount);
    }
}