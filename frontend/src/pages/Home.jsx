import './Home.css'
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function Home() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState(undefined);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        fetch('/api/my-assignment', { signal: controller.signal })
            .then((res) => {
                if (res.status === 404) return null;
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(setAssignment)
            .catch((err) => {
                if (err.name !== 'AbortError') setFailed(true);
            });

        return () => controller.abort();
    }, []);

    let nameText;
    if (failed) nameText = "Kon je getrokken naam niet laden.";
    else if (assignment === undefined) nameText = "aan het laden...";
    else if (assignment === null) nameText = "Er is nog niet getrokken.";
    else nameText = `Jouw getrokken naam is: ${assignment.name}`;

    return (
        <div className='home'>
            <h3>Welkom, {user?.name}</h3>
            <div className='home-body'>
                <Card
                    title="getrokken naam"
                    txt={nameText}
                    btnTxt="ga naar mijn getrokken naam"
                    btnDo={() => navigate("/name")}
                />
                <Card
                    title="verlanglijstje"
                    txt="Bekijk en pas je verlanglijstje aan."
                    btnTxt="ga naar mijn verlanglijstje"
                    btnDo={() => navigate("/mylist")}
                />
            </div>
        </div>
    );
}

function Card({ txt, title, btnTxt, btnDo }) {
    return (
        <WaCard>
            <h4>{title}</h4>
            <p>{txt}</p>
            <WaButton pill variant="brand" onClick={btnDo}>{btnTxt}</WaButton>
        </WaCard>
    );
}