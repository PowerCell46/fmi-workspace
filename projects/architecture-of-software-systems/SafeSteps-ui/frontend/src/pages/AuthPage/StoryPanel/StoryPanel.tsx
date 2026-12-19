import type { AuthMode } from '../authMode';
import './StoryPanel.css';

interface StoryPanelProps {
    mode: AuthMode;
}

interface Story {
    statement: string;
    sub: string;
}

const STORIES: Record<AuthMode, Story> = {
    login: {
        statement: 'Know the street before you walk it.',
        sub: 'Surface, weather and hazard readings from sensors across the city, in one place.',
    },
    register: {
        statement: 'Spot a problem? Say so in a minute.',
        sub: "Your reports reach the operators who keep Sofia's pavements safe.",
    },
};

const MODES = Object.keys(STORIES) as AuthMode[];

function StoryPanel({ mode }: StoryPanelProps) {
    return (
        <header className="story-panel">
            <h1 className="story-panel-brand">
                <img
                    src="/leaf.svg"
                    alt=""
                    width="36"
                    height="36"
                />
                <span>SafeSteps</span>
            </h1>
            <div className="story-panel-copy">
                {MODES.map((storyMode) => (
                    <div
                        key={storyMode}
                        className={storyMode === mode ? 'story-panel-item story-panel-item-active' : 'story-panel-item'}
                        inert={storyMode !== mode}
                    >
                        <p className="story-panel-statement">{STORIES[storyMode].statement}</p>
                        <p className="story-panel-sub">{STORIES[storyMode].sub}</p>
                    </div>
                ))}
            </div>
        </header>
    );
}

export default StoryPanel;
