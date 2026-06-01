function isObjectIdLike(value) {
  return value && typeof value === "object" && typeof value.toHexString === "function";
}

function normalizeMongoValue(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeMongoValue);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (isObjectIdLike(value)) {
    return value.toString();
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const result = {};
  for (const [key, nestedValue] of Object.entries(value)) {
    if (key === "__v" || key === "createdAt" || key === "updatedAt") {
      continue;
    }

    if (key === "_id") {
      if (result.id === undefined) {
        result.id = normalizeMongoValue(nestedValue);
      }
      continue;
    }

    if (key === "deleted") {
      result.eliminado = nestedValue;
      continue;
    }

    result[key] = normalizeMongoValue(nestedValue);
  }

  return result;
}

export function documentToPlain(document) {
  if (!document) {
    return null;
  }

  const plain = typeof document.toObject === "function"
    ? document.toObject({ depopulate: false, versionKey: false })
    : document;

  return normalizeMongoValue(plain);
}

export function toPersistenceData(entity) {
  const source = typeof entity?.toObject === "function" ? entity.toObject() : entity;
  const data = { ...source };

  delete data._id;
  delete data.createdAt;
  delete data.updatedAt;

  if (data.eliminado !== undefined) {
    data.deleted = data.eliminado;
    delete data.eliminado;
  }

  if (data.id !== undefined) {
    delete data.id;
  }

  if (data.id_medico && typeof data.id_medico === "object" && data.id_medico.id) {
    data.id_medico = data.id_medico.id;
  }

  if (data.paciente && typeof data.paciente === "object" && data.paciente.id) {
    data.paciente = data.paciente.id;
  }

  return data;
}
