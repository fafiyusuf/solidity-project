// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Escrow {
    address public buyer;
    address public seller;
    address public arbitrator;

    uint public amount;
    bool public isFunded;
    bool public isReleased;

    string public itemName;
    string public orderId;
    
    enum ShippingStatus { NotShipped, Shipped, Delivered }
    ShippingStatus public shippingStatus;

    constructor(address _seller, address _arbitrator, string memory _itemName, string memory _orderId) {
        buyer = msg.sender;
        seller = _seller;
        arbitrator = _arbitrator;
        itemName = _itemName;
        orderId = _orderId;
        shippingStatus = ShippingStatus.NotShipped;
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

    function markAsShipped() external {
        require(msg.sender == seller, "Only seller can mark as shipped");
        require(shippingStatus == ShippingStatus.NotShipped, "Already shipped or delivered");
        shippingStatus = ShippingStatus.Shipped;
    }

    function markAsDelivered() external {
        require(msg.sender == buyer, "Only buyer can mark as delivered");
        require(shippingStatus == ShippingStatus.Shipped, "Must be shipped first");
        shippingStatus = ShippingStatus.Delivered;
    }

    function getEscrowDetails() external view returns (
        address _buyer,
        address _seller,
        address _arbitrator,
        uint _amount,
        bool _isFunded,
        bool _isReleased,
        string memory _itemName,
        string memory _orderId,
        ShippingStatus _shippingStatus
    ) {
        return (buyer, seller, arbitrator, amount, isFunded, isReleased, itemName, orderId, shippingStatus);
    }
}