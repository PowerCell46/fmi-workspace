export interface RuleCheck {
    id: string;
    label: string;
    isMet: (value: string) => boolean;
}

export function areAllRulesMet(rules: RuleCheck[], value: string): boolean {
    return rules.every((rule) => rule.isMet(value));
}
