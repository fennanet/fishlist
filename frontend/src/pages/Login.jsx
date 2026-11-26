import './Login.css'
import WaInput from '@awesome.me/webawesome/dist/react/input/index.js';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
export default function Login() {
    return(
        <div className='login'>
            <h2>
                log in
            </h2>
            <div className='center'>
                <WaCard className="login-card">
                    <div>
                        <WaInput label="naam"></WaInput>
                        <WaInput label="wachtwoord" type="password" password-toggle></WaInput>
                        <WaButton pill>log in</WaButton>
                    </div>
                </WaCard>
            </div>
            

        </div>
        
    );
}