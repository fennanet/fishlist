import './Home.css'
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import { useAuth } from '../components/AuthContext';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
import { useNavigate } from 'react-router-dom';


export default function Home() {
    const { user, loading, refresh } = useAuth();

    const navigate = useNavigate();

    return (
        <div className='home'>
            <h3>Welkom, {user.name}</h3>
            <div className='home-body'>
                <Card txt="jouw getrokken naam is: ?" title="getrokken naam" btnTxt="ga naar mijn getrokken naam" btnDo={() => navigate("/name")} />
                <Card txt=" " title="verlanglijstje" btnTxt="ga naar mijn verlanglijstje" btnDo={() => navigate("/mylist")} />

            </div>
        </div>
       
        
    );
}

function Card({txt, title, btnTxt, btnDo}) {
    return(
        <WaCard>
            <h4>{title}</h4>
            <p>{txt}</p>
            <WaButton pill variant="brand" onClick={btnDo}>{btnTxt}</WaButton>
        </WaCard>
    );

}