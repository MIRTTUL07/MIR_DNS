// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title DecentralizedDNS
 * @dev A smart contract for registering and managing domain names on the Ethereum blockchain.
 * It handles ownership, payments for registration and updates, and allows the contract owner to withdraw funds.
 */
contract DecentralizedDNS {
    address public owner;

    uint256 public constant REGISTRATION_FEE = 0.001 ether;
    uint256 public constant UPDATE_FEE = 0.0005 ether;

    struct Domain {
        string domainName;
        string ipAddress;
        address owner;
        uint256 registrationTime;
    }

    mapping(string => Domain) public domains;

    event DomainRegistered(address indexed owner, string domain, string ip);
    event DomainUpdated(address indexed owner, string domain, string newIp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the contract owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Registers a new domain name.
     * @param _domainName The domain name to register.
     * @param _ipAddress The IP address to associate with the domain.
     */
    function registerDomain(string memory _domainName, string memory _ipAddress) public payable {
        require(bytes(domains[_domainName].domainName).length == 0, "Domain already registered");
        require(msg.value >= REGISTRATION_FEE, "Insufficient registration fee");

        domains[_domainName] = Domain({
            domainName: _domainName,
            ipAddress: _ipAddress,
            owner: msg.sender,
            registrationTime: block.timestamp
        });

        emit DomainRegistered(msg.sender, _domainName, _ipAddress);
    }

    /**
     * @dev Updates the IP address of an existing domain.
     * @param _domainName The domain name to update.
     * @param _newIpAddress The new IP address.
     */
    function updateDomain(string memory _domainName, string memory _newIpAddress) public payable {
        require(bytes(domains[_domainName].domainName).length > 0, "Domain not registered");
        require(domains[_domainName].owner == msg.sender, "Not the domain owner");
        require(msg.value >= UPDATE_FEE, "Insufficient update fee");

        domains[_domainName].ipAddress = _newIpAddress;

        emit DomainUpdated(msg.sender, _domainName, _newIpAddress);
    }

    /**
     * @dev Allows the contract owner to withdraw the entire balance.
     */
    function withdraw() public onlyOwner {
        payable(owner).transfer(address(this).balance);
    }

    /**
     * @dev Resolves a domain name to its IP address.
     * @param _domainName The domain name to resolve.
     * @return The IP address as a string.
     */
    function resolveDomain(string memory _domainName) public view returns (string memory) {
        return domains[_domainName].ipAddress;
    }

    /**
     * @dev Gets the owner of a domain.
     * @param _domainName The domain name.
     * @return The owner's wallet address.
     */
    function getOwner(string memory _domainName) public view returns (address) {
        return domains[_domainName].owner;
    }

    /**
     * @dev Gets the current ETH balance of the contract.
     * @return The balance in wei.
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}