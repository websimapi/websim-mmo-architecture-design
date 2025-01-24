export class EntityManager {
  constructor() {
    this.entities = new Map();
    this.playerEntity = null;
    this.buildables = new Map();
    this.ownedStructures = new Map();
  }

  createEntity(entityData) {
    // Create game entity from network data
    const entity = {
      id: entityData.id,
      position: new THREE.Vector3(),
      model: null, // 3D model reference
      type: entityData.type
    };
    
    this.entities.set(entity.id, entity);
    return entity;
  }

  removeEntity(entityId) {
    this.entities.delete(entityId);
  }

  update() {
    // Update all entity states
    for (const entity of this.entities.values()) {
      // Update entity logic
    }
  }

  render() {
    // Handle entity rendering
    for (const entity of this.entities.values()) {
      // Render entity
    }
  }

  createBuildable(data) {
    const buildable = {
      id: data.id,
      position: new THREE.Vector3(data.x, data.y, data.z),
      owner: data.owner,
      type: data.type,
      value: data.value,
      model: null
    };

    // Load appropriate 3D model
    this.loadBuildableModel(buildable);
    this.buildables.set(buildable.id, buildable);
  }

  loadBuildableModel(buildable) {
    // Load model based on type
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    buildable.model = new THREE.Mesh(geometry, material);
    buildable.model.position.copy(buildable.position);
  }

  verifyOwnership(structureId, playerId) {
    return this.ownedStructures.get(structureId)?.owner === playerId;
  }
}