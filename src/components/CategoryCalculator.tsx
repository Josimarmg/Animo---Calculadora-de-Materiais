import React, { useMemo } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Flame,
  Hammer,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { formatMaterialLabel } from '../data/recipes';
import type { CategoryConfig, StockInputMap } from '../types/calculator';
import {
  calculateMaterials,
  parseNonNegativeInt,
  sanitizeIntegerInput,
} from '../utils/calculateMaterials';

interface CategoryCalculatorProps {
  category: CategoryConfig;
  targetMaterialId: string;
  desiredQuantity: string;
  stocks: StockInputMap;
  onTargetChange: (materialId: string) => void;
  onDesiredQuantityChange: (value: string) => void;
  onStockChange: (materialId: string, value: string) => void;
  onClear: () => void;
}

const ptNumber = new Intl.NumberFormat('pt-BR');

function formatNumber(n: number): string {
  return ptNumber.format(n);
}

function handleIntegerKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  if (
    ['-', '+', '.', ',', 'e', 'E'].includes(e.key)
  ) {
    e.preventDefault();
  }
}

export function CategoryCalculator({
  category,
  targetMaterialId,
  desiredQuantity,
  stocks,
  onTargetChange,
  onDesiredQuantityChange,
  onStockChange,
  onClear,
}: CategoryCalculatorProps) {
  const isMarcenaria = category.id === 'marcenaria';
  const accentText = isMarcenaria ? 'text-amber-800' : 'text-sky-800';
  const accentIconBg = isMarcenaria
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : 'bg-sky-50 text-sky-800 border-sky-200';
  const accentFocus = isMarcenaria
    ? 'focus:border-amber-700 focus:ring-amber-700/20'
    : 'focus:border-sky-700 focus:ring-sky-700/20';
  const accentHighlightBg = isMarcenaria ? 'bg-amber-50/70' : 'bg-sky-50/70';

  const result = useMemo(
    () => calculateMaterials(category, targetMaterialId, desiredQuantity, stocks),
    [category, targetMaterialId, desiredQuantity, stocks]
  );

  const desiredQtyNum = parseNonNegativeInt(desiredQuantity);
  const targetIndex = category.materials.findIndex(
    (m) => m.id === targetMaterialId
  );

  const handleStepDesiredQty = (delta: number) => {
    const next = Math.max(0, desiredQtyNum + delta);
    onDesiredQuantityChange(String(next));
  };

  const basicStockRaw = stocks[category.basicResourceId] ?? '';
  const isBasicMissing = basicStockRaw.trim() === '';

  return (
    <section
      id={category.id}
      aria-labelledby={`${category.id}-heading`}
      data-testid={`section-${category.id}`}
      className="bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col"
    >
      {/* Cabeçalho da categoria */}
      <div className="px-5 py-5 sm:px-6 border-b border-zinc-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${accentIconBg}`}
            aria-hidden="true"
          >
            {isMarcenaria ? (
              <Hammer className="w-5 h-5" />
            ) : (
              <Flame className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h2
              id={`${category.id}-heading`}
              className="text-xl font-semibold tracking-tight text-zinc-900"
            >
              {category.title}
            </h2>
            <p className="text-sm text-zinc-500">{category.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          aria-label={`Limpar campos de ${category.title}`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-sm font-medium text-zinc-700 bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
        >
          <RotateCcw className="w-4 h-4 text-zinc-500" aria-hidden="true" />
          <span>Limpar</span>
        </button>
      </div>

      {/* Controles principais: Material desejado e Quantidade desejada */}
      <div className="px-5 py-5 sm:px-6 grid grid-cols-1 sm:grid-cols-12 gap-4 bg-zinc-50/60 border-b border-zinc-200">
        <div className="sm:col-span-7">
          <label
            htmlFor={`${category.id}-target`}
            className="block text-sm font-medium text-zinc-800 mb-1.5"
          >
            Material desejado
          </label>
          <div className="relative">
            <select
              id={`${category.id}-target`}
              value={targetMaterialId}
              onChange={(e) => onTargetChange(e.target.value)}
              className={`w-full min-h-[44px] pl-3.5 pr-10 py-2 text-sm font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg appearance-none transition-colors focus:outline-none focus:ring-3 ${accentFocus}`}
            >
              {category.materials.map((mat, idx) => (
                <option key={mat.id} value={mat.id}>
                  {idx + 1}. {mat.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-zinc-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor={`${category.id}-quantity`}
            className="block text-sm font-medium text-zinc-800 mb-1.5"
          >
            Quantidade desejada
          </label>
          <div className="flex items-stretch">
            <button
              type="button"
              onClick={() => handleStepDesiredQty(-1)}
              disabled={desiredQtyNum <= 0}
              aria-label={`Diminuir quantidade desejada de ${category.title}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-white border border-r-0 border-zinc-300 rounded-l-lg text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <input
              id={`${category.id}-quantity`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              min={0}
              step={1}
              value={desiredQuantity}
              placeholder="0"
              onKeyDown={handleIntegerKeyDown}
              onFocus={(e) => {
                if (e.target.value === '0') e.target.select();
              }}
              onChange={(e) =>
                onDesiredQuantityChange(sanitizeIntegerInput(e.target.value))
              }
              className={`w-full min-h-[44px] px-3 py-2 text-center font-mono tabular-nums text-base font-semibold text-zinc-900 bg-white border border-zinc-300 focus:z-10 focus:outline-none focus:ring-3 ${accentFocus}`}
            />
            <button
              type="button"
              onClick={() => handleStepDesiredQty(1)}
              aria-label={`Aumentar quantidade desejada de ${category.title}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-white border border-l-0 border-zinc-300 rounded-r-lg text-zinc-700 hover:bg-zinc-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Estoque atual de cada material */}
      <div className="px-5 py-5 sm:px-6 border-b border-zinc-200">
        <div className="flex items-baseline justify-between gap-2 mb-3.5">
          <h3 className="text-sm font-semibold text-zinc-900">
            Estoque atual
          </h3>
          <span className="text-xs text-zinc-500">
            Campos vazios valem 0
          </span>
        </div>

        <div className="divide-y divide-zinc-100">
          {category.materials.map((mat, idx) => {
            const inputId = `${category.id}-stock-${mat.id}`;
            const prevMat = idx > 0 ? category.materials[idx - 1] : null;
            const isRequired = mat.isBasicResource;
            const isAboveTarget = idx > targetIndex;
            const value = stocks[mat.id] ?? '';
            const showBasicRequiredHint = isRequired && isBasicMissing;

            return (
              <div
                key={mat.id}
                className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${
                  isAboveTarget ? 'opacity-55' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={inputId}
                    className="block text-sm font-medium text-zinc-900 leading-snug"
                  >
                    {mat.name}
                    {isRequired && (
                      <span className={`ml-1 ${accentText}`} aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>
                  <div className="text-xs text-zinc-500 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                    {isRequired ? (
                      <span>Recurso básico · Obrigatório</span>
                    ) : (
                      <span className="whitespace-nowrap">
                        {mat.costFromPrevious}{' '}
                        {formatMaterialLabel(
                          mat.costFromPrevious ?? 1,
                          prevMat!
                        )}{' '}
                        = 1 · Opcional
                      </span>
                    )}
                    {showBasicRequiredHint && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-medium">
                          Campo obrigatório (usando 0)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="w-28 sm:w-32 shrink-0">
                  <input
                    id={inputId}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={0}
                    step={1}
                    required={isRequired}
                    aria-invalid={showBasicRequiredHint ? true : undefined}
                    value={value}
                    placeholder="0"
                    onKeyDown={handleIntegerKeyDown}
                    onFocus={(e) => {
                      if (e.target.value === '0') e.target.select();
                    }}
                    onChange={(e) =>
                      onStockChange(
                        mat.id,
                        sanitizeIntegerInput(e.target.value)
                      )
                    }
                    className={`w-full min-h-[44px] px-3 py-2 text-right font-mono tabular-nums text-sm font-medium text-zinc-900 bg-white border rounded-lg transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-3 ${
                      showBasicRequiredHint
                        ? 'border-amber-500 focus:border-amber-600 focus:ring-amber-500/20'
                        : `border-zinc-300 ${accentFocus}`
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Painel de resultados */}
      <div
        className="px-5 py-5 sm:px-6 flex-1 flex flex-col gap-5 bg-zinc-50/40"
        aria-live="polite"
        data-testid={`results-${category.id}`}
      >
        {/* Resumo principal */}
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-900">Resultado</h3>
            <span className="text-xs text-zinc-500">
              {result.targetMaterial.name}
            </span>
          </div>

          {result.desiredQuantity === 0 ? (
            <div className="px-4 py-3.5 rounded-xl bg-zinc-100 text-sm text-zinc-600">
              Informe uma quantidade desejada maior que zero para calcular os
              materiais necessários.
            </div>
          ) : result.goalReached ? (
            <div
              data-testid={`goal-reached-${category.id}`}
              className="px-4 py-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3"
            >
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">Objetivo alcançado</p>
                <p className="text-emerald-800 mt-0.5">
                  Você já possui{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatNumber(result.targetOwned)}
                  </span>{' '}
                  {formatMaterialLabel(
                    result.targetOwned,
                    result.targetMaterial
                  )}{' '}
                  para uma meta de{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatNumber(result.desiredQuantity)}
                  </span>
                  .
                  {result.targetSurplus > 0
                    ? ` Excedente no estoque: +${formatNumber(
                        result.targetSurplus
                      )} ${formatMaterialLabel(
                        result.targetSurplus,
                        result.targetMaterial
                      )}.`
                    : ' Quantidade exata no estoque.'}
                </p>
              </div>
            </div>
          ) : null}

          {/* Métricas do resumo (grade 2x2 equilibrada sem caixas aninhadas) */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pt-1">
            <div className="col-span-2">
              <dt className="text-xs text-zinc-500">Material desejado</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                {result.targetMaterial.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500">Quantidade desejada</dt>
              <dd className="text-base font-semibold font-mono tabular-nums text-zinc-900 mt-0.5">
                {formatNumber(result.desiredQuantity)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500">Já possui no estoque</dt>
              <dd className="text-base font-semibold font-mono tabular-nums text-zinc-900 mt-0.5">
                {formatNumber(result.targetOwned)}
              </dd>
            </div>
            <div className="col-span-2 pt-2 border-t border-zinc-200/80">
              <dt className="text-xs text-zinc-500">
                Total a coletar ({result.basicResource.name})
              </dt>
              <dd
                data-testid={`basic-to-collect-${category.id}`}
                className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${
                  result.basicResourceToCollect > 0
                    ? accentText
                    : 'text-emerald-700'
                }`}
              >
                {formatNumber(result.basicResourceToCollect)}{' '}
                <span className="text-sm font-sans font-medium text-zinc-600">
                  {formatMaterialLabel(
                    result.basicResourceToCollect,
                    result.basicResource
                  )}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Detalhamento etapa por etapa */}
        {result.desiredQuantity > 0 && (
          <div className="border-t border-zinc-200 pt-4">
            <h4 className="text-xs font-semibold text-zinc-700 mb-2.5">
              Materiais adicionais por etapa
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Material
                    </th>
                    <th
                      scope="col"
                      className="py-2 px-2 text-right font-medium whitespace-nowrap"
                    >
                      Necessário
                    </th>
                    <th
                      scope="col"
                      className="py-2 px-2 text-right font-medium whitespace-nowrap"
                    >
                      Em estoque
                    </th>
                    <th
                      scope="col"
                      className="py-2 pl-2 text-right font-medium whitespace-nowrap"
                    >
                      Falta
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {result.steps.map((step) => {
                    const isBasic = step.material.isBasicResource;
                    const actionWord = isBasic ? 'Coletar' : 'Fabricar';
                    const hasDeficit = step.missing > 0;

                    return (
                      <tr
                        key={step.material.id}
                        className={
                          isBasic && hasDeficit ? accentHighlightBg : ''
                        }
                      >
                        <td className="py-2.5 pr-3 align-middle">
                          <div className="font-medium text-zinc-900">
                            {step.material.name}
                          </div>
                          <div className="text-xs text-zinc-500">
                            {hasDeficit
                              ? `${actionWord} ${formatNumber(step.missing)}`
                              : step.surplus > 0
                              ? `Suficiente · sobram ${formatNumber(
                                  step.surplus
                                )}`
                              : step.required === 0
                              ? 'Não é necessário'
                              : 'Estoque suficiente'}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-zinc-700 align-middle">
                          {formatNumber(step.required)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-zinc-600 align-middle">
                          {formatNumber(step.owned)}
                        </td>
                        <td
                          className={`py-2.5 pl-2 text-right font-mono tabular-nums font-semibold align-middle ${
                            hasDeficit ? accentText : 'text-emerald-700'
                          }`}
                        >
                          {formatNumber(step.missing)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
