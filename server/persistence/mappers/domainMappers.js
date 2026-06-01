import { Medico } from "../../domain/actores/medico.js";
import { Paciente } from "../../domain/actores/paciente.js";
import { Turno } from "../../domain/turno/turno.js";
import { Notificacion } from "../../domain/notificaciones/notificacion.js";
import { documentToPlain, toPersistenceData } from "./baseMapper.js";

function createMapper(DomainClass) {
  return {
    toDomain(document) {
      const plain = documentToPlain(document);
      return plain ? new DomainClass(plain) : null;
    },

    toDomainList(documents) {
      return documents.map((document) => this.toDomain(document));
    },

    toPersistence(entity) {
      return toPersistenceData(entity);
    },
  };
}

export const MedicoMapper = createMapper(Medico);
export const PacienteMapper = createMapper(Paciente);
export const TurnoMapper = createMapper(Turno);
export const NotificacionMapper = createMapper(Notificacion);

