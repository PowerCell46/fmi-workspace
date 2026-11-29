import Icon from '../../../components/shared/Icon/Icon';
import type { AuthMode } from '../authMode';
import RegisterScene from './RegisterScene/RegisterScene';
import SignInScene from './SignInScene/SignInScene';
import './StoryPanel.css';

interface StoryPanelProps {
    mode: AuthMode;
}

function StoryPanel({ mode }: StoryPanelProps) {
    return (
        <section className="story-panel">
            <span className="story-panel-brand">
                <Icon name="brand" size={20} />
                VirtualStockMarket
            </span>
            <div className="story-panel-scenes">
                <SignInScene isActive={mode === 'sign-in'} />
                <RegisterScene isActive={mode === 'register'} />
            </div>
        </section>
    );
}

export default StoryPanel;
