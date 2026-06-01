import mongoose from "mongoose";
import { BadRequestError } from "../errors/appError.js";

export class MongoRepository {
  constructor({ model, mapper }) {
    this.model = model;
    this.mapper = mapper;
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
    const document = await this.model.create(this.mapper.toPersistence(data));
    return this.mapper.toDomain(document);
  }

  async findAll() {
    const documents = await this.model.find({});
    return this.mapper.toDomainList(documents);
  }

  async findById(id, { incluirEliminados = false } = {}) {
    this.validarId(id);
    const query = this.model.findById(id);

    if (incluirEliminados) {
      query.setOptions({ withDeleted: true });
    }

    const document = await query;
    return this.mapper.toDomain(document);
  }

  async update(id, data) {
    this.validarId(id);
    const document = await this.model.findByIdAndUpdate(
      id,
      this.mapper.toPersistence(data),
      { new: true, runValidators: true },
    );
    return this.mapper.toDomain(document);
  }

  async delete(id) {
    this.validarId(id);
    const document = await this.model.findByIdAndUpdate(
      id,
      { deleted: true },
      { new: true },
    );
    return this.mapper.toDomain(document);
  }
}

