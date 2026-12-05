import { describe, expect, it } from 'vitest';
import { leerPrecarga, resolverTipo, tramoPresupuesto, validarCampo } from './contacto';
import { etiquetasTipoTodas } from '@/i18n/textos/contacto';

describe('validarCampo', () => {
  it('rechaza «marta@» y un mensaje de 10 caracteres (PRD §8)', () => {
    expect(validarCampo('email', 'marta@')).toBe('email');
    expect(validarCampo('mensaje', '0123456789')).toBe('mensajeCorto');
  });

  it('acepta datos válidos', () => {
    expect(validarCampo('nombre', 'Ana')).toBeNull();
    expect(validarCampo('email', 'ana@ejemplo.com')).toBeNull();
    expect(validarCampo('mensaje', 'Queremos reformar un piso en Gràcia.')).toBeNull();
    expect(validarCampo('privacidad', 'true')).toBeNull();
    expect(validarCampo('tipoProyecto', 'reforma-integral')).toBeNull();
  });

  it('campos obligatorios y mínimos', () => {
    expect(validarCampo('nombre', ' ')).toBe('obligatorio');
    expect(validarCampo('apellidos', 'A')).toBe('minimo2');
    expect(validarCampo('tipoProyecto', '')).toBe('obligatorio');
    expect(validarCampo('privacidad', '')).toBe('obligatorio');
  });

  it('teléfono opcional: 9 dígitos o internacional', () => {
    expect(validarCampo('telefono', '')).toBeNull();
    expect(validarCampo('telefono', '612 34 56 78')).toBeNull();
    expect(validarCampo('telefono', '+34 612 345 678')).toBeNull();
    expect(validarCampo('telefono', '0044 20 7946 0000')).toBeNull();
    expect(validarCampo('telefono', '12345')).toBe('telefono');
  });
});

describe('precarga desde el presupuesto', () => {
  it('lee tipo, rango y mensaje', () => {
    const p = leerPrecarga(
      new URLSearchParams({ tipo: 'reforma-integral', rango: '146.000 € - 234.000 €', mensaje: 'He calculado...' }),
    );
    expect(p).toEqual({ tipo: 'reforma-integral', presupuesto: '150000-500000', rango: '146.000 € - 234.000 €', mensaje: 'He calculado...' });
  });

  it('acepta el formato inglés, etiquetas y min/max', () => {
    expect(leerPrecarga(new URLSearchParams({ rango: '€146,000 - €234,000' })).presupuesto).toBe('150000-500000');
    expect(resolverTipo('Reforma integral', etiquetasTipoTodas)).toBe('reforma-integral');
    expect(resolverTipo('Full renovation', etiquetasTipoTodas)).toBe('reforma-integral');
    expect(resolverTipo('rehabilitacion-de-fachada')).toBe('rehabilitacion-fachada');
    expect(resolverTipo('inventado')).toBeNull();
    const p = leerPrecarga(new URLSearchParams({ min: '30000', max: '45000' }), { formatoImporte: (n) => `${n} €` });
    expect(p.presupuesto).toBe('menos-50000');
    expect(p.rango).toBe('30000 € - 45000 €');
  });

  it('tramos por punto medio', () => {
    expect(tramoPresupuesto(100_000, 140_000)).toBe('50000-150000');
    expect(tramoPresupuesto(600_000, 900_000)).toBe('mas-500000');
  });
});
