import './Name.css'
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import { useEffect, useState } from 'react';

const URL_RE = /(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/gi;

function linkify(text) {
    return text.split(URL_RE).map((part, i) => {
        if (i % 2 === 0) return part;

        const trail = part.match(/[.,;:!?)\]]+$/)?.[0] ?? '';
        const url = trail ? part.slice(0, -trail.length) : part;
        const href = url.toLowerCase().startsWith('www.') ? `https://${url}` : url;

        return (
            <span key={i}>
                <a href={href} target="_blank" rel="noopener noreferrer">{url}</a>
                {trail}
            </span>
        );
    });
}

export default function Name() {
    const [data, setData] = useState(undefined);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        fetch('/api/my-assignment/wishlist', { signal: controller.signal })
            .then((res) => {
                if (res.status === 404) return null;
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(setData)
            .catch((err) => {
                if (err.name !== 'AbortError') setFailed(true);
            });

        return () => controller.abort();
    }, []);

    let content;
    if (failed) {
        content = <p className="error">Kon het verlanglijstje niet laden.</p>;
    } else if (data === undefined) {
        content = <p>aan het laden...</p>;
    } else if (data === null) {
        content = <p>Er is nog niet getrokken.</p>;
    } else {
        const entries = data.wishlist.filter((text) => text.trim() !== '');
        content = (
            <>
                <h3>verlanglijstje van {data.name}</h3>
                <WaCard>
                    {entries.length === 0 ? (
                        <p><i>{data.name} heeft nog niets op het lijstje gezet.</i></p>
                    ) : (
                        <ol>
                            {entries.map((text, i) => (
                                <li key={i} style={{ overflowWrap: 'anywhere' }}>
                                    {linkify(text)}
                                </li>
                            ))}
                        </ol>
                    )}
                </WaCard>
            </>
        );
    }

    return (
        <div className='center'>
            <div className='name'>{content}</div>
        </div>
    );
}