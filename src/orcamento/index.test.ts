import { describe, expect, it } from 'vitest';
import { versao } from './index';

describe('orcamento', () => {
  it('exporta a versão do módulo', () => {
    expect(versao).toBe(1);
  });
});
