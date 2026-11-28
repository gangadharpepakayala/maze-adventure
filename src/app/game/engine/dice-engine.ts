export class DiceEngine {
  public static rollDice(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  public static canReachTarget(currentStep: number, roll: number, finishStep: number = 1000): {
    canMove: boolean;
    targetStep: number;
    overshot: boolean;
    stepsRemaining: number;
  } {
    const stepsRemaining = finishStep - currentStep;
    const proposed = currentStep + roll;

    if (proposed > finishStep) {
      return {
        canMove: false,
        targetStep: currentStep,
        overshot: true,
        stepsRemaining
      };
    }

    return {
      canMove: true,
      targetStep: proposed,
      overshot: false,
      stepsRemaining
    };
  }
}
