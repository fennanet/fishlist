import './Login.css'
import WaInput from '@awesome.me/webawesome/dist/react/input/index.js';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';

export default function Login() {
    return(
        <div className='login'>
            <h2>
                log in
            </h2>
            <div className='center'>
                <WaCard className="login-card">
                    <div>
                        <WaInput label="name"></WaInput>
                        <WaInput label="password" type="password" password-toggle></WaInput>
                    </div>
                </WaCard>
            </div>
            

        </div>
        
    );
}