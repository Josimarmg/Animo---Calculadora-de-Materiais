import { useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_LIST,
  createInitialStocks,
  getDefaultTargetId,
} from './data/recipes';
import type { CategoryId, StockInputMap } from './types/calculator';
import { CategoryCalculator } from './components/CategoryCalculator';

interface CategoryState {
  targetMaterialId: string;
  desiredQuantity: string;
  stocks: StockInputMap;
}

function createInitialCategoryState(id: CategoryId): CategoryState {
  const category = CATEGORIES[id];
  return {
    targetMaterialId: getDefaultTargetId(category),
    desiredQuantity: '1',
    stocks: createInitialStocks(category),
  };
}

export default function App() {
  const [state, setState] = useState<Record<CategoryId, CategoryState>>(() => ({
    marcenaria: createInitialCategoryState('marcenaria'),
    fornalha: createInitialCategoryState('fornalha'),
  }));

  const updateTarget = (categoryId: CategoryId, targetMaterialId: string) => {
    setState((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        targetMaterialId,
      },
    }));
  };

  const updateDesiredQuantity = (
    categoryId: CategoryId,
    desiredQuantity: string
  ) => {
    setState((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        desiredQuantity,
      },
    }));
  };

  const updateStock = (
    categoryId: CategoryId,
    materialId: string,
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        stocks: {
          ...prev[categoryId].stocks,
          [materialId]: value,
        },
      },
    }));
  };

  const clearCategory = (categoryId: CategoryId) => {
    setState((prev) => ({
      ...prev,
      [categoryId]: createInitialCategoryState(categoryId),
    }));
  };

  const clearAll = () => {
    setState({
      marcenaria: createInitialCategoryState('marcenaria'),
      fornalha: createInitialCategoryState('fornalha'),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-100 text-zinc-900">
      {/* Barra superior (3 zonas, altura compacta) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#topo"
            className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded"
          >
            Animo
          </a>

          <nav
            aria-label="Navegação rápida"
            className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-zinc-600"
          >
            <a
              href="#marcenaria"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
            >
              Marcenaria
            </a>
            <a
              href="#fornalha"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
            >
              Fornalha
            </a>
            <a
              href="#receitas"
              className="hidden sm:inline-block hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
            >
              Receitas
            </a>
          </nav>

          <button
            type="button"
            onClick={clearAll}
            className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
          >
            Limpar tudo
          </button>
        </div>
      </header>

      <main
        id="topo"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        {/* Introdução concisa */}
        <div className="mb-6 sm:mb-8 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 text-balance">
            Calculadora de Materiais
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
            Escolha o item que deseja fabricar para evoluir o motorhome,
            informe a quantidade e preencha seu estoque atual. O cálculo desconta
            cada etapa automaticamente.
          </p>
        </div>

        {/* Duas categorias independentes lado a lado no computador, empilhadas no celular */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {CATEGORY_LIST.map((category) => {
            const catState = state[category.id];
            return (
              <CategoryCalculator
                key={category.id}
                category={category}
                targetMaterialId={catState.targetMaterialId}
                desiredQuantity={catState.desiredQuantity}
                stocks={catState.stocks}
                onTargetChange={(matId) => updateTarget(category.id, matId)}
                onDesiredQuantityChange={(val) =>
                  updateDesiredQuantity(category.id, val)
                }
                onStockChange={(matId, val) =>
                  updateStock(category.id, matId, val)
                }
                onClear={() => clearCategory(category.id)}
              />
            );
          })}
        </div>

        {/* Referência rápida das receitas */}
        <section
          id="receitas"
          aria-labelledby="receitas-heading"
          className="mt-8 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6"
        >
          <h2
            id="receitas-heading"
            className="text-base font-semibold text-zinc-900 mb-4"
          >
            Receitas de fabricação
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-amber-800 mb-2">
                Marcenaria
              </h3>
              <ul className="space-y-1.5 text-sm text-zinc-600 font-mono tabular-nums">
                <li>8 Blocos de madeira = 1 Madeira bruta</li>
                <li>8 Madeiras brutas = 1 Tábua simples</li>
                <li>8 Tábuas simples = 1 Viga laminada</li>
                <li>4 Vigas laminadas = 1 Componente de madeira densificada</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-800 mb-2">
                Fornalha
              </h3>
              <ul className="space-y-1.5 text-sm text-zinc-600 font-mono tabular-nums">
                <li>8 Areias minerais = 1 Minério peneirado grosso</li>
                <li>8 Minérios peneirados grossos = 1 Minério refinado</li>
                <li>8 Minérios refinados = 1 Tijolo de minério sinterizado</li>
                <li>
                  4 Tijolos de minério sinterizado = 1 Placa de minério
                  microcristalino
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-zinc-500 flex flex-wrap items-center justify-between gap-2">
          <span>Animo · Calculadora de Materiais para Motorhome</span>
          <span>Cálculo local instantâneo</span>
        </div>
      </footer>
    </div>
  );
}
