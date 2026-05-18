import {planSchema} from "../../schemas/zod/planSchema.js";

export class Plan {
  id;
  nombre;
  coberturas = [];

  constructor(props) {
    Object.assign(this, props);
  }

  static from(data) {
    return new Plan(planSchema.parse(data));
  }
}