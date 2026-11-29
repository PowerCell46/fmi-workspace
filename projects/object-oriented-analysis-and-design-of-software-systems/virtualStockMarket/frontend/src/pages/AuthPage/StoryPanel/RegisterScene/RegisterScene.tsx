import StoryScene from '../StoryScene/StoryScene';
import CountUp from './CountUp/CountUp';
import './RegisterScene.css';

interface RegisterSceneProps {
    isActive: boolean;
}

const STEPS = ['Choose a username', 'Build your watchlist', 'Place your first order'];

function RegisterScene({ isActive }: RegisterSceneProps) {
    return (
        <StoryScene isActive={isActive}>
            <p className="register-scene-eyebrow">Every new account starts with</p>
            <CountUp isActive={isActive} />
            <p className="register-scene-sub">
                in virtual cash to trade real stocks at live prices. No card, no real money.
            </p>
            <ol className="register-scene-steps">
                {STEPS.map((step, stepIndex) => (
                    <li
                        key={step}
                        className="register-scene-step"
                    >
                        <span className="register-scene-step-number">{stepIndex + 1}</span>
                        {step}
                    </li>
                ))}
            </ol>
        </StoryScene>
    );
}

export default RegisterScene;
