import { describe, expect, it } from 'vitest';
import { identificarRuta, idiomaDeRuta, ruta, rutaEquivalente } from './rutas';

describe('rutas e idioma equivalente', () => {
  it('construye rutas por idioma', () => {
    expect(ruta('proyectos', 'en')).toBe('/en/projects');
    expect(ruta('ficha', 'es', 'casa-sorrallet')).toBe('/proyectos/casa-sorrallet');
  });

  it('mantiene la ficha al cambiar de idioma', () => {
    expect(rutaEquivalente('/proyectos/casa-sorrallet', 'en')).toBe('/en/projects/casa-sorrallet');
    expect(rutaEquivalente('/en/projects/casa-sorrallet/', 'es')).toBe('/proyectos/casa-sorrallet');
  });

  it('traduce el resto de páginas', () => {
    expect(rutaEquivalente('/', 'en')).toBe('/en/');
    expect(rutaEquivalente('/en', 'es')).toBe('/');
    expect(rutaEquivalente('/premios', 'en')).toBe('/en/awards');
    expect(rutaEquivalente('/en/estimate', 'es')).toBe('/presupuesto');
    expect(rutaEquivalente('/aviso-legal/', 'en')).toBe('/en/legal-notice');
  });

  it('una ruta desconocida lleva al inicio del otro idioma', () => {
    expect(identificarRuta('/no-existe')).toBeNull();
    expect(rutaEquivalente('/no-existe', 'en')).toBe('/en/');
  });

  it('detecta el idioma de la URL', () => {
    expect(idiomaDeRuta('/en/team')).toBe('en');
    expect(idiomaDeRuta('/equipo')).toBe('es');
    expect(idiomaDeRuta('/entrevista')).toBe('es');
  });
});
