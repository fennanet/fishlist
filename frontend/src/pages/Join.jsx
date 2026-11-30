import './Join.css'
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaInput from '@awesome.me/webawesome/dist/react/input/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';

import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

import { useAuth } from '../components/AuthContext';


export default function Join() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, authLoading, refresh } = useAuth();

  
  const [token] = useState(
    () => new URLSearchParams(window.location.search).get("token")?.trim() || null
  );

  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); 
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/home", { replace: true });
      return;
    }
    navigate(location.pathname, { replace: true });
  }, [token]); 

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    fetch(`/api/auth/invite/${encodeURIComponent(token)}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error("Deze link is ongeldig of al gebruikt.");
        if (!res.ok) throw new Error(`Fout (HTTP ${res.status})`);
        return res.json();
      })
      .then((json) => {
        setInvite(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoadError(err.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token]);



  async function sendPassword() {
    setFormError(null);

    if (pass1.length < 8 || pass1.length > 72) {
      setFormError("Je wachtwoord moet tussen 8 en 72 tekens lang zijn.");
      return;
    }
    if (pass1 !== pass2) {
      setFormError("Wachtwoorden komen niet overeen.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: pass1 }),
      });

      if (res.status === 401) throw new Error("Deze link is ongeldig of al gebruikt.");
      if (res.status === 400) throw new Error("Ongeldig wachtwoord (8-72 tekens).");
      if (!res.ok) throw new Error(`Fout (HTTP ${res.status})`);

      navigate("/home", { replace: true });
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  }

  if (!token || loading) {
    return <div className="join"><p>aan het laden...</p></div>;
  }

  if (loadError) {
    return <div className="join"><p className="error">{loadError}</p></div>;
  }

  if (authLoading) return null;                        
  if (user) return <Navigate to="/home" replace />;

  return (
    <div className="join">
      <h2>Hallo, {invite.name}</h2>
      <p><i>Om je aan te melden dien je eerst nog een wachtwoord in te stellen.</i></p>
      <div className="center">
        <WaCard className="join-card">
          <div>
            {formError && <p className="error">{formError}</p>}
            <WaInput
              label="nieuw wachtwoord"
              type="password"
              passwordToggle
              value={pass1}
              autoComplete="new-password"
              onInput={(e) => setPass1(e.target.value)}
            />
            <WaInput
              label="herhaal wachtwoord"
              type="password"
              passwordToggle
              value={pass2}
              autoComplete="new-password"
              onInput={(e) => setPass2(e.target.value)}
            />
            <WaButton pill loading={submitting} onClick={sendPassword}>
              Verzend
            </WaButton>
          </div>
        </WaCard>
      </div>
    </div>
  );
}