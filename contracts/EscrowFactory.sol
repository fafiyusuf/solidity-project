// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Escrow.sol";

contract EscrowFactory {
    address[] private _escrows;

    event EscrowCreated(
        address indexed escrow,
        address indexed buyer,
        address indexed seller,
        address arbitrator
    );

    function createEscrow(address seller, address arbitrator) external returns (address) {
        Escrow escrow = new Escrow(seller, arbitrator);
        address escrowAddress = address(escrow);

        _escrows.push(escrowAddress);
        emit EscrowCreated(escrowAddress, msg.sender, seller, arbitrator);

        return escrowAddress;
    }

    function getEscrows() external view returns (address[] memory) {
        return _escrows;
    }
}
