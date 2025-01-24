import Web3 from 'web3';
import { Contract } from 'web3-eth-contract';

export class BlockchainManager {
  constructor() {
    this.web3 = new Web3('https://polygon-rpc.com');
    this.contract = null;
    this.initialize();
  }

  async initialize() {
    // Initialize smart contract connection
    const contractAddress = process.env.CONTRACT_ADDRESS;
    const contractABI = require('./contracts/BuildingNFT.json');
    this.contract = new Contract(contractABI, contractAddress);
  }

  async mintNFT(structureData) {
    try {
      const metadata = this.createMetadata(structureData);
      const result = await this.contract.methods
        .mintStructure(metadata)
        .send({ from: structureData.owner });
      return result;
    } catch (error) {
      console.error('Minting error:', error);
      throw error;
    }
  }

  createMetadata(structureData) {
    return {
      name: structureData.name,
      description: structureData.description,
      image: structureData.preview,
      attributes: {
        size: structureData.size,
        materials: structureData.materials,
        location: structureData.location,
        creator: structureData.creator
      }
    };
  }

  async trackBuildMetrics(buildId, metrics) {
    try {
      return await this.contract.methods.updateBuildMetrics(
        buildId,
        metrics.favorites,
        metrics.views,
        metrics.remixes,
        metrics.uniqueChanges
      ).send();
    } catch (error) {
      console.error('Failed to update build metrics:', error);
      throw error;
    }
  }

  async createTrade(offerData) {
    try {
      return await this.contract.methods.createTrade(
        offerData.offerId,
        offerData.offerAssets,
        offerData.wantedAssets
      ).send({ from: offerData.creator });
    } catch (error) {
      console.error('Failed to create trade:', error);
      throw error;
    }
  }
}