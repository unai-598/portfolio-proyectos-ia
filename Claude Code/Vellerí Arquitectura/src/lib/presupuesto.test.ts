import { describe, expect, it } from 'vitest';
import {
  calcularPresupuesto,
  calcularPlazo,
  camposPendientes,
  ErrorPresupuesto,
  paramsARespuestas,
  rangoContacto,
  respuestasAParams,
  superficieValida,
  type Respuestas,
} from './presupuesto';
import { formatoMoneda } from './formato';

/** Ejemplo de referencia de PRD §8 y CONTENIDO §8. */
const ejemplo: Respuestas = {
  tipo: 'reforma-integral',
  inmueble: 'piso',
  ubicacion: 'barcelona',
  m2: 90,
  estado: 'actualizacion',
  acabados: 'medio',
  cocina: true,
  banos: 2,
  distribucion: false,
  extras: ['aerotermia'],
  inicio: 'pronto',
};

describe('ejemplo de referencia', () => {
  const r = calcularPresupuesto(ejemplo);

  it('da 146.000 € - 234.000 € con IVA', () => {
    expect(r.total).toEqual({ min: 146000, max: 234000 });
    // formatoMoneda usa espacio de no separación antes de «€»
    const texto = `${formatoMoneda(r.total.min, 'es')} - ${formatoMoneda(r.total.max, 'es')}`.replace(/ /g, ' ');
    expect(texto).toBe('146.000 € - 234.000 €');
    expect(formatoMoneda(r.total.min, 'en')).toBe('€146,000');
  });

  it('desglosa obra, partidas, licencias, honorarios e IVA según la fórmula', () => {
    expect(r.desglose.obra.min).toBeCloseTo(89100); // 900 x 90 x 1,10
    expect(r.desglose.obra.max).toBeCloseTo(138600); // 1.400 x 90 x 1,10
    expect(r.desglose.partidas).toEqual({ min: 27000, max: 47000 }); // cocina + 2 baños + aerotermia
    expect(r.obraTotal.min).toBeCloseTo(116100);
    expect(r.obraTotal.max).toBeCloseTo(185600);
    expect(r.desglose.licencias.min).toBeCloseTo(4644); // 4 %
    expect(r.desglose.honorarios.min).toBeCloseTo(11610); // 10 %
    expect(r.ivaObra).toBe(0.1); // reforma de vivienda
    expect(r.desglose.iva.min).toBeCloseTo(11610 + 11610 * 0.21);
    expect(r.totalExacto.min).toBeCloseTo(146402.1);
    expect(r.totalExacto.max).toBeCloseTo(234041.6);
  });

  it('el desglose suma el total antes de redondear', () => {
    const { obra, partidas, licencias, honorarios, iva } = r.desglose;
    expect(obra.min + partidas.min + licencias.min + honorarios.min + iva.min).toBeCloseTo(r.totalExacto.min);
    expect(obra.max + partidas.max + licencias.max + honorarios.max + iva.max).toBeCloseTo(r.totalExacto.max);
  });

  it('plazo de 14-21 semanas (10 + 90/12 = 17,5 +/-20 %)', () => {
    expect(r.plazo).toEqual({ min: 14, max: 21 });
  });

  it('corresponde al rango de Contacto 150.000-500.000 €', () => {
    expect(rangoContacto(r.total)).toBe('150000-500000');
  });
});

describe('acabados', () => {
  const base = calcularPresupuesto(ejemplo).total;

  it('con «Lujo» la horquilla sube', () => {
    const lujo = calcularPresupuesto({ ...ejemplo, acabados: 'lujo' }).total;
    expect(lujo.min).toBeGreaterThan(base.min);
    expect(lujo.max).toBeGreaterThan(base.max);
  });

  it('con «Estándar» la horquilla baja', () => {
    const estandar = calcularPresupuesto({ ...ejemplo, acabados: 'estandar' }).total;
    expect(estandar.min).toBeLessThan(base.min);
    expect(estandar.max).toBeLessThan(base.max);
  });

  it('el orden es Estándar < Medio < Alto < Lujo', () => {
    const totales = (['estandar', 'medio', 'alto', 'lujo'] as const).map(
      (acabados) => calcularPresupuesto({ ...ejemplo, acabados }).totalExacto.min,
    );
    expect([...totales].sort((a, b) => a - b)).toEqual(totales);
  });
});

describe('superficie', () => {
  it.each([5, 19, 19.9, 2000.5, 2001, 10000, 0, -90, NaN, Infinity])('rechaza %s m²', (m2) => {
    expect(superficieValida(m2)).toBe(false);
    expect(() => calcularPresupuesto({ ...ejemplo, m2 })).toThrow(ErrorPresupuesto);
    try {
      calcularPresupuesto({ ...ejemplo, m2 });
    } catch (e) {
      expect((e as ErrorPresupuesto).campo).toBe('m2');
    }
  });

  it('rechaza una superficie vacía', () => {
    const { m2: _m2, ...sinM2 } = ejemplo;
    expect(camposPendientes(sinM2)).toContain('m2');
    expect(() => calcularPresupuesto(sinM2 as Respuestas)).toThrow(ErrorPresupuesto);
  });

  it.each([20, 2000])('acepta los límites (%s m²)', (m2) => {
    expect(superficieValida(m2)).toBe(true);
    expect(() => calcularPresupuesto({ ...ejemplo, m2 })).not.toThrow();
  });
});

describe('obra nueva', () => {
  const obraNueva: Respuestas = { ...ejemplo, tipo: 'obra-nueva', inmueble: 'casa', m2: 200 };

  it('ignora el estado', () => {
    const bien = calcularPresupuesto({ ...obraNueva, estado: 'bien' });
    const deteriorado = calcularPresupuesto({ ...obraNueva, estado: 'deteriorado' });
    const sinEstado = calcularPresupuesto({ ...obraNueva, estado: undefined });
    expect(bien.totalExacto).toEqual(deteriorado.totalExacto);
    expect(bien.totalExacto).toEqual(sinEstado.totalExacto);
  });

  it('no pide el estado, pero en reforma sí', () => {
    expect(camposPendientes({ ...obraNueva, estado: undefined })).toEqual([]);
    expect(camposPendientes({ ...ejemplo, estado: undefined })).toEqual(['estado']);
  });

  it('aplica honorarios del 12 % e IVA del 21 %', () => {
    const r = calcularPresupuesto(obraNueva);
    expect(r.pctHonorarios).toBe(0.12);
    expect(r.ivaObra).toBe(0.21);
    expect(r.desglose.honorarios.min).toBeCloseTo(r.obraTotal.min * 0.12);
  });

  it('plazo: 36 + m²/10', () => {
    expect(calcularPlazo('obra-nueva', 200)).toEqual({ min: 45, max: 67 }); // 56 +/-20 %
  });
});

describe('otras reglas de la fórmula', () => {
  it('en reforma, el estado cambia el resultado', () => {
    const bien = calcularPresupuesto({ ...ejemplo, estado: 'bien' }).totalExacto.min;
    const deteriorado = calcularPresupuesto({ ...ejemplo, estado: 'deteriorado' }).totalExacto.min;
    expect(bien).toBeLessThan(deteriorado);
  });

  it('el cambio de distribución suma un 10 % a la obra (no a las partidas)', () => {
    const r = calcularPresupuesto({ ...ejemplo, distribucion: true });
    expect(r.desglose.obra.min).toBeCloseTo(89100 * 1.1);
    expect(r.desglose.partidas).toEqual({ min: 27000, max: 47000 });
  });

  it('las partidas se multiplican por el coeficiente de acabados', () => {
    const r = calcularPresupuesto({ ...ejemplo, acabados: 'lujo' });
    expect(r.desglose.partidas.min).toBeCloseTo(27000 * 1.6);
  });

  it('honorarios mínimos de 3.000 €', () => {
    const r = calcularPresupuesto({
      ...ejemplo,
      tipo: 'rehabilitacion-fachada',
      m2: 20,
      cocina: false,
      banos: 0,
      extras: [],
    });
    expect(r.desglose.honorarios).toEqual({ min: 3000, max: 3000 });
  });

  it('locales: IVA del 21 % sobre la obra', () => {
    expect(calcularPresupuesto({ ...ejemplo, tipo: 'local-comercial', inmueble: 'local' }).ivaObra).toBe(0.21);
    expect(calcularPresupuesto({ ...ejemplo, inmueble: 'local' }).ivaObra).toBe(0.21);
  });

  it('el total se redondea a miles', () => {
    const r = calcularPresupuesto({ ...ejemplo, m2: 137 });
    expect(r.total.min % 1000).toBe(0);
    expect(r.total.max % 1000).toBe(0);
  });

  it('rechaza opciones inválidas', () => {
    expect(() => calcularPresupuesto({ ...ejemplo, banos: 7 })).toThrow(ErrorPresupuesto);
    expect(() => calcularPresupuesto({ ...ejemplo, tipo: 'castillo' as never })).toThrow(ErrorPresupuesto);
  });
});

describe('parámetros de URL', () => {
  it('ida y vuelta reproduce el mismo resultado', () => {
    const params = respuestasAParams(ejemplo);
    expect(params.toString()).toBe(
      'tipo=reforma-integral&inmueble=piso&ubicacion=barcelona&m2=90&estado=actualizacion&acabados=medio&cocina=si&banos=2&distribucion=no&extras=aerotermia&inicio=pronto',
    );
    const leidas = paramsARespuestas(new URLSearchParams(params.toString()));
    expect(leidas).toEqual(ejemplo);
    expect(calcularPresupuesto(leidas as Respuestas).total).toEqual({ min: 146000, max: 234000 });
  });

  it('«Ninguno» se guarda como extras=ninguno', () => {
    const p = respuestasAParams({ ...ejemplo, extras: [] });
    expect(p.get('extras')).toBe('ninguno');
    expect(paramsARespuestas(p).extras).toEqual([]);
  });

  it('ignora valores desconocidos o fuera de rango', () => {
    const r = paramsARespuestas(new URLSearchParams('tipo=castillo&m2=5&banos=9&cocina=quiza&extras=helipuerto'));
    expect(r).toEqual({});
  });

  it('en obra nueva no guarda el estado', () => {
    expect(respuestasAParams({ ...ejemplo, tipo: 'obra-nueva' }).has('estado')).toBe(false);
  });
});
