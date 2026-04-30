// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Escrow.sol";

contract EscrowFactory {
    address[] private _escrows;

    event EscrowCreated(
        address indexed escrow,
        address indexed buyer,
        address indexed seller,
        address arbitrator,
        string itemName,
        string orderId
    );

    function createEscrow(address buyer, address seller, address arbitrator, string memory itemName, string memory orderId) external returns (address) {
        Escrow escrow = new Escrow(buyer, seller, arbitrator, itemName, orderId);
        address escrowAddress = address(escrow);

        _escrows.push(escrowAddress);
        emit EscrowCreated(escrowAddress, buyer, seller, arbitrator, itemName, orderId);

        return escrowAddress;
    }

    function getEscrows() external view returns (address[] memory) {
        return _escrows;
    }
}
