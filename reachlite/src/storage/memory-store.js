export class MemoryQueueStore {
  #items = [];
  #nextId = 1;

  async add(item) {
    const saved = { ...item, id: this.#nextId++ };
    this.#items.push(saved);
    return saved;
  }

  async all() {
    return this.#items.map((item) => ({ ...item }));
  }

  async delete(id) {
    this.#items = this.#items.filter((item) => item.id !== id);
  }

  async clear() {
    this.#items = [];
  }
}

export class MemoryCacheStore {
  #items = new Map();

  async match(key) {
    const response = this.#items.get(key);
    return response ? response.clone() : undefined;
  }

  async put(key, response) {
    this.#items.set(key, response.clone());
  }

  async clear() {
    this.#items.clear();
  }
}
