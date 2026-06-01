import { describe, it, expect, jest } from '@jest/globals';
import { BusquedaTurnoModel } from '../../../server/schemas/busquedaTurnoSchema.js';

describe('BusquedaTurnoModel (Mongoose)', () => {
  it('debe tener validacion de fechaHasta', () => {
    const validacion = BusquedaTurnoModel.schema.path('fechaHasta').validators.find(v => v.message.includes('posterior'));
    
    // context simulates 'this'
    const ctxValido = { fechaDesde: new Date('2026-01-01') };
    const resultValido = validacion.validator.call(ctxValido, new Date('2026-01-02'));
    expect(resultValido).toBe(true);

    const ctxInvalido = { fechaDesde: new Date('2026-01-02') };
    const resultInvalido = validacion.validator.call(ctxInvalido, new Date('2026-01-01'));
    expect(resultInvalido).toBe(false);
  });
});
