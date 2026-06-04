import mongoose from "mongoose";
import { BadRequestError } from "../errors/appError.js";

function normalizeEntityData(entity) {
  if (!entity) {
    return entity;
  }

  if (typeof entity.toObject === "function") {
    const plain = entity.toObject({ depopulate: true, versionKey: false });
    delete plain._id;
    delete plain.id;
    delete plain.createdAt;
    delete plain.updatedAt;
    return plain;
  }

  const clone = { ...entity };
  delete clone._id;
  delete clone.id;
  delete clone.createdAt;
  delete clone.updatedAt;
  return clone;
}

export class MongoRepository {
  constructor({ model }) {
    this.model = model;
  }

  isValidId(id) {
    return mongoose.Types.ObjectId.isValid(String(id));
  }

  validarId(id) {
    if (!this.isValidId(id)) {
      throw new BadRequestError("El id no es valido");
    }
  }

  async create(data) {
    return await this.model.create(normalizeEntityData(data));
  }

  async findAll() {
    return await this.model.find({});
  }

  async findById(id, { incluirEliminados = false } = {}) {
    this.validarId(id);
    const query = this.model.findById(id);

    if (incluirEliminados) {
      query.setOptions({ withDeleted: true });
    }

    return await query;
  }

  async update(id, data) {
    this.validarId(id);
    return await this.model.findByIdAndUpdate(
      id,
      normalizeEntityData(data),
      { new: true, runValidators: true },
    );
  }

  async delete(id) {
    this.validarId(id);
    return await this.model.findByIdAndUpdate(
      id,
      { deleted: true },
      { new: true },
    );
  }
}

