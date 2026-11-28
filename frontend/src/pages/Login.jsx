import './Login.css'
import WaInput from '@awesome.me/webawesome/dist/react/input/index.js';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
import { Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../components/AuthContext';

export default function Login() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const { user, loading, refresh } = useAuth();


    async function logIn() {
        if (submitting) return;
        setFormError(null);

        if (!name.trim() || !password) {
            setFormError("Vul je naam en wachtwoord in.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, password }),
            });

            if (res.status === 401) throw new Error("Verkeerde naam of wachtwoord.");
            if (!res.ok) throw new Error(`Fout (HTTP ${res.status})`);

            await refresh();
            navigate("/home", { replace: true });
        } catch (err) {
            setFormError(err.message);
            setSubmitting(false);
        }
    }

    function onEnter(e) {
        if (e.key === "Enter") logIn();
    }

    if (loading) return null;                        
    if (user) return <Navigate to="/home" replace />;

    const onSubmit = (e) => {
    e.preventDefault()
    logIn()
}

    return (
        <div className='login'>
            <h2>log in</h2>
            <div className='center'>
                <WaCard className="login-card">
                    {/* <div> */}
                        <form onSubmit={onSubmit}>
                            {formError && <p className="error">{formError}</p>}
                            <WaInput
                                label="naam"
                                name="username"
                                type="text"
                                autocomplete="username"
                                value={name}
                                onInput={(e) => setName(e.target.value)}
                                required
                            />
                            <WaInput
                                label="wachtwoord"
                                name="password"
                                type="password"
                                autocomplete="current-password"
                                passwordToggle
                                value={password}
                                onInput={(e) => setPassword(e.target.value)}
                                required
                            />
                            <WaButton pill type="submit" loading={submitting}>
                                log in
                            </WaButton>
                        </form>
                    {/* </div> */}
                </WaCard>
            </div>
        </div>
    );
}