import StoryScene from '../StoryScene/StoryScene';
import MoversList from './MoversList/MoversList';
import './SignInScene.css';

interface SignInSceneProps {
    isActive: boolean;
}

function SignInScene({ isActive }: SignInSceneProps) {
    return (
        <StoryScene isActive={isActive}>
            <p className="sign-in-scene-eyebrow">Market today</p>
            <h2 className="sign-in-scene-heading">Today’s biggest movers</h2>
            <MoversList />
        </StoryScene>
    );
}

export default SignInScene;
