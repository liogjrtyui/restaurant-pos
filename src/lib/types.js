// Type definitions for the restaurant POS system

export class MenuItem {
  constructor(id, category_id, name, price, image, description, status) {
    this.id = id; this.category_id = category_id; this.name = name;
    this.price = price; this.image = image; this.description = description;
    this.status = status;
  }
}

export class Order {
  constructor(id, table_id, status, total, note, created_at, items = []) {
    this.id = id; this.table_id = table_id; this.status = status;
    this.total = total; this.note = note; this.created_at = created_at; this.items = items;
  }
}

export class Table {
  constructor(id, label, capacity, status) {
    this.id = id; this.label = label; this.capacity = capacity; this.status = status;
  }
}
