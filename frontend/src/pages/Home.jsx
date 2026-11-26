import './Home.css'
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';


export default function Home() {
    return (
        <div className='home-body'>
            <Card txt="lol" />
            <Card txt="lol" />
            <Card txt="lol" />
        </div>
        
    );
}

function Card({txt}) {
    return(
        <WaCard>
            <p>{txt}</p>
            <img
                slot="media"
                src="https://images.unsplash.com/photo-1559209172-0ff8f6d49ff7?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=500&q=80"
                alt="A kitten sits patiently between a terracotta pot and decorative grasses."
            />

            <strong>Mittens</strong><br />
            This kitten is as cute as he is playful. Bring him home today!<br />
            <small className="wa-caption-s">6 weeks old</small>

            <wa-button slot="footer" variant="brand" pill>More Info</wa-button>
            <wa-rating slot="footer-actions" label="Rating"></wa-rating>
        </WaCard>
    );

}