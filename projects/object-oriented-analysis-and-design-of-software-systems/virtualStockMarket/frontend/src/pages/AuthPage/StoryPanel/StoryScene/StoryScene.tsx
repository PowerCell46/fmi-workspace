import type { ReactNode } from 'react';
import './StoryScene.css';

interface StorySceneProps {
    isActive: boolean;
    children: ReactNode;
}

function StoryScene({ isActive, children }: StorySceneProps) {
    return (
        <div
            className="story-scene"
            data-active={isActive}
            aria-hidden={!isActive}
        >
            {children}
        </div>
    );
}

export default StoryScene;
