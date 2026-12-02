import type { CategoryConfig, CategoryId, StockInputMap } from '../types/calculator';

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  marcenaria: {
    id: 'marcenaria',
    title: 'Marcenaria',
    subtitle: 'Madeira para o motorhome',
    basicResourceId: 'bloco_madeira',
    materials: [
      {
        id: 'bloco_madeira',
        name: 'Bloco de madeira',
        pluralName: 'Blocos de madeira',
        isBasicResource: true,
      },
      {
        id: 'madeira_bruta',
        name: 'Madeira bruta',
        pluralName: 'Madeiras brutas',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'tabua_simples',
        name: 'Tábua simples',
        pluralName: 'Tábuas simples',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'viga_laminada',
        name: 'Viga laminada',
        pluralName: 'Vigas laminadas',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'componente_densificado',
        name: 'Componente de madeira densificada',
        pluralName: 'Componentes de madeira densificada',
        costFromPrevious: 4,
        isBasicResource: false,
      },
    ],
  },
  fornalha: {
    id: 'fornalha',
    title: 'Fornalha',
    subtitle: 'Minérios e ligas sinterizadas',
    basicResourceId: 'areia_mineral',
    materials: [
      {
        id: 'areia_mineral',
        name: 'Areia mineral',
        pluralName: 'Areias minerais',
        isBasicResource: true,
      },
      {
        id: 'minerio_peneirado_grosso',
        name: 'Minério peneirado grosso',
        pluralName: 'Minérios peneirados grossos',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'minerio_refinado',
        name: 'Minério refinado',
        pluralName: 'Minérios refinados',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'tijolo_sinterizado',
        name: 'Tijolo de minério sinterizado',
        pluralName: 'Tijolos de minério sinterizado',
        costFromPrevious: 8,
        isBasicResource: false,
      },
      {
        id: 'placa_microcristalino',
        name: 'Placa de minério microcristalino',
        pluralName: 'Placas de minério microcristalino',
        costFromPrevious: 4,
        isBasicResource: false,
      },
    ],
  },
};

export const CATEGORY_LIST: CategoryConfig[] = [
  CATEGORIES.marcenaria,
  CATEGORIES.fornalha,
];

export function createInitialStocks(category: CategoryConfig): StockInputMap {
  const stocks: StockInputMap = {};
  for (const material of category.materials) {
    stocks[material.id] = material.isBasicResource ? '0' : '';
  }
  return stocks;
}

export function getDefaultTargetId(category: CategoryConfig): string {
  return category.materials[category.materials.length - 1].id;
}

export function formatMaterialLabel(
  quantity: number,
  material: { name: string; pluralName: string }
): string {
  return quantity === 1 ? material.name : material.pluralName;
}
