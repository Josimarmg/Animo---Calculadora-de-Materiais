import type {
  CalculationResult,
  CategoryConfig,
  StepCalculation,
  StockInputMap,
} from '../types/calculator';

/**
 * Sanitizes raw input into a non-negative integer string (or empty string).
 * Rejects negative signs, decimals, and non-digit characters.
 */
export function sanitizeIntegerInput(raw: string): string {
  const digitsOnly = raw.replace(/\D+/g, '');
  if (digitsOnly === '') {
    return '';
  }
  return digitsOnly.replace(/^0+(?=\d)/, '');
}

/**
 * Parses a sanitized input string into a safe non-negative integer.
 * Empty values are treated as 0 as specified.
 */
export function parseNonNegativeInt(raw: string | undefined): number {
  if (!raw) {
    return 0;
  }
  const clean = sanitizeIntegerInput(raw);
  if (clean === '') {
    return 0;
  }
  const parsed = Number.parseInt(clean, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
}

/**
 * Computes required crafting steps backwards from the selected target material
 * down to the basic resource, deducting existing stock once per tier and stopping
 * demand propagation whenever a tier's stock already covers its requirement.
 */
export function calculateMaterials(
  category: CategoryConfig,
  targetMaterialId: string,
  desiredQuantityRaw: string | number,
  stocks: StockInputMap
): CalculationResult {
  const materials = category.materials;
  const targetIndex = materials.findIndex((m) => m.id === targetMaterialId);
  const resolvedTargetIndex = targetIndex >= 0 ? targetIndex : materials.length - 1;
  const targetMaterial = materials[resolvedTargetIndex];
  const basicResource = materials[0];

  const desiredQuantity =
    typeof desiredQuantityRaw === 'number'
      ? Math.max(0, Math.floor(Number.isFinite(desiredQuantityRaw) ? desiredQuantityRaw : 0))
      : parseNonNegativeInt(desiredQuantityRaw);

  const steps: StepCalculation[] = [];
  let requiredForCurrentTier = desiredQuantity;

  for (let i = resolvedTargetIndex; i >= 0; i--) {
    const material = materials[i];
    const owned = parseNonNegativeInt(stocks[material.id]);
    const required = requiredForCurrentTier;
    const usedFromStock = Math.min(required, owned);
    const missing = Math.max(0, required - owned);
    const surplus = Math.max(0, owned - required);

    steps.push({
      material,
      tierIndex: i,
      required,
      owned,
      usedFromStock,
      missing,
      surplus,
    });

    if (i > 0) {
      const costFromPrevious = material.costFromPrevious ?? 1;
      requiredForCurrentTier = missing * costFromPrevious;
    }
  }

  const targetStep = steps[0];
  const basicStep = steps[steps.length - 1];

  const goalReached = desiredQuantity > 0 && targetStep.owned >= desiredQuantity;

  return {
    categoryId: category.id,
    targetMaterial,
    desiredQuantity,
    targetOwned: targetStep.owned,
    goalReached,
    targetSurplus: targetStep.surplus,
    steps,
    basicResource,
    basicResourceTotalNeeded: basicStep.required,
    basicResourceToCollect: basicStep.missing,
  };
}
