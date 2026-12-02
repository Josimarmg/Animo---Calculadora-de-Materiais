export type CategoryId = 'marcenaria' | 'fornalha';

export interface MaterialDefinition {
  id: string;
  name: string;
  pluralName: string;
  /** How many units of the previous tier are needed to craft 1 unit of this material. Undefined for basic resource. */
  costFromPrevious?: number;
  isBasicResource: boolean;
}

export interface CategoryConfig {
  id: CategoryId;
  title: string;
  subtitle: string;
  basicResourceId: string;
  materials: MaterialDefinition[];
}

export type StockInputMap = Record<string, string>;

export interface StepCalculation {
  material: MaterialDefinition;
  tierIndex: number;
  /** Total units required at this step (either desired quantity for target, or derived from next tier's missing craft count). */
  required: number;
  /** Units the user already owns in stock for this material. */
  owned: number;
  /** Units consumed from existing stock at this step. */
  usedFromStock: number;
  /** Additional units that must be crafted (or collected if basic resource). */
  missing: number;
  /** Remaining unused stock at this step when owned > required. */
  surplus: number;
}

export interface CalculationResult {
  categoryId: CategoryId;
  targetMaterial: MaterialDefinition;
  desiredQuantity: number;
  targetOwned: number;
  goalReached: boolean;
  targetSurplus: number;
  /** Ordered from target material down to the basic resource (the exact backward calculation chain). */
  steps: StepCalculation[];
  basicResource: MaterialDefinition;
  basicResourceTotalNeeded: number;
  basicResourceToCollect: number;
}
