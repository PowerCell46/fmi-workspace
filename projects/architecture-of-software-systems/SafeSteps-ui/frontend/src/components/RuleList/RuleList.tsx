import Icon from '../Icon/Icon';
import type { RuleCheck } from './ruleCheck';
import './RuleList.css';

interface RuleListProps {
    id: string;
    rules: RuleCheck[];
    value: string;
}

function RuleList({ id, rules, value }: RuleListProps) {
    return (
        <ul className="rule-list" id={id}>
            {rules.map((rule) => {
                const isMet = rule.isMet(value);

                return (
                    <li
                        key={rule.id}
                        className={isMet ? 'rule-list-item rule-list-item-met' : 'rule-list-item'}
                    >
                        <Icon name={isMet ? 'check' : 'dot'} className="rule-list-icon" />
                        <span>{rule.label}</span>
                        <span className="visually-hidden">{isMet ? ', met' : ', not met yet'}</span>
                    </li>
                );
            })}
        </ul>
    );
}

export default RuleList;
